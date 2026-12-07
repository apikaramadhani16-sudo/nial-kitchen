<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CreateOrderRequest;
use App\Models\Address;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemTopping;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Topping;
use App\Models\User;
use App\Notifications\NewOrderAdminNotification;
use App\Notifications\OrderStatusUpdatedNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    private function generateOrderNumber(): string
    {
        $date = Carbon::now('Asia/Jakarta')->format('Ymd');
        $random = strtoupper(Str::random(4));
        $count = Order::whereDate('created_at', Carbon::today('Asia/Jakarta'))->count() + 1;
        $sequence = str_pad((string)$count, 3, '0', STR_PAD_LEFT);

        return "NK-{$date}-{$sequence}{$random}";
    }

    public function store(CreateOrderRequest $request): JsonResponse
    {
        $user = $request->user();

        // Build order contents from either a direct purchase or selected cart items.
        $targetCartItems = collect();
        $itemsToOrder = [];
        $calculatedSubtotal = 0;
        $directItem = $request->input('direct_item');

        if (is_array($directItem)) {
            $product = Product::where('is_active', true)->find($directItem['product_id']);
            if (!$product) {
                return response()->json([
                    'success' => false,
                    'message' => 'Produk yang dipilih saat ini sedang tidak tersedia.',
                ], 422);
            }

            $toppings = Topping::whereIn('id', $directItem['topping_ids'])->get();
            $toppingCount = $toppings->count();
            if ($toppingCount < 1 || $toppingCount > 3) {
                return response()->json([
                    'success' => false,
                    'message' => 'Setiap item pie buah harus memiliki minimal 1 dan maksimal 3 pilihan topping buah.',
                ], 422);
            }

            $itemSubtotal = $product->price * $directItem['quantity'];
            $calculatedSubtotal += $itemSubtotal;
            $itemsToOrder[] = [
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => $product->price,
                'quantity' => $directItem['quantity'],
                'subtotal' => $itemSubtotal,
                'toppings' => $toppings->map(fn($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                ])->all(),
            ];
        } else {
            $cart = Cart::with(['items.product', 'items.toppings'])
                ->where('user_id', $user->id)
                ->first();

            if (!$cart || $cart->items->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Keranjang belanja Anda masih kosong. Silakan pilih pie buah dan topping terlebih dahulu.',
                ], 422);
            }

            $targetCartItems = $cart->items;
            if ($request->filled('selected_cart_item_ids') && is_array($request->selected_cart_item_ids) && count($request->selected_cart_item_ids) > 0) {
                $selectedIds = array_map('intval', $request->selected_cart_item_ids);
                $targetCartItems = $cart->items->whereIn('id', $selectedIds);
                if ($targetCartItems->isEmpty()) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Tidak ada produk terpilih di keranjang belanja yang dapat diproses.',
                    ], 422);
                }
            }

            foreach ($targetCartItems as $cartItem) {
                $product = Product::where('is_active', true)->find($cartItem->product_id);
                if (!$product) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Produk di keranjang saat ini sedang tidak tersedia.',
                    ], 422);
                }

                $toppingCount = $cartItem->toppings->count();
                if ($toppingCount < 1 || $toppingCount > 3) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Setiap item pie buah harus memiliki minimal 1 dan maksimal 3 pilihan topping buah.',
                    ], 422);
                }

                $itemSubtotal = $product->price * $cartItem->quantity;
                $calculatedSubtotal += $itemSubtotal;

                $itemsToOrder[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'quantity' => $cartItem->quantity,
                    'subtotal' => $itemSubtotal,
                    'toppings' => $cartItem->toppings->map(fn($t) => [
                        'id' => $t->id,
                        'name' => $t->name,
                    ])->all(),
                ];
            }
        }

        // Delivery fee from settings or 0
        // Delivery fee calculation based on distance (Rp3.000 / km)
        $deliveryFee = 0;
        if ($request->delivery_method === 'delivery') {
            if ($request->filled('delivery_distance') && is_numeric($request->delivery_distance)) {
                $distance = floatval($request->delivery_distance);
                $ratePerKm = 3000;
                $deliveryFee = (int) round($distance * $ratePerKm);
            } else {
                $deliveryFee = (int) Setting::get('default_delivery_fee', 0);
            }
        }

        $totalAmount = $calculatedSubtotal + $deliveryFee;

        // Payment status based on method
        $paymentMethod = $request->payment_method;
        $paymentStatus = $paymentMethod === 'transfer' ? 'waiting_verification' : 'unpaid';

        // 3. Database Transaction
        $order = DB::transaction(function () use (
            $user,
            $request,
            $calculatedSubtotal,
            $deliveryFee,
            $totalAmount,
            $paymentMethod,
            $paymentStatus,
            $itemsToOrder,
            $targetCartItems
        ) {
            // Create Order
            $order = Order::create([
                'order_number' => $this->generateOrderNumber(),
                'user_id' => $user->id,
                'customer_name' => $request->customer_name,
                'customer_phone' => $request->customer_phone,
                'customer_email' => $request->customer_email,
                'delivery_method' => $request->delivery_method,
                'needed_date' => $request->needed_date,
                'subtotal' => $calculatedSubtotal,
                'delivery_fee' => $deliveryFee,
                'total_amount' => $totalAmount,
                'payment_method' => $paymentMethod,
                'payment_status' => $paymentStatus,
                'status' => 'pending',
                'customer_notes' => $request->customer_notes,
            ]);

            // Save Order Items & Snapshot Toppings
            foreach ($itemsToOrder as $itemData) {
                $orderItem = OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $itemData['product_id'],
                    'product_name' => $itemData['product_name'],
                    'unit_price' => $itemData['unit_price'],
                    'quantity' => $itemData['quantity'],
                    'subtotal' => $itemData['subtotal'],
                ]);

                foreach ($itemData['toppings'] as $topping) {
                    OrderItemTopping::create([
                        'order_item_id' => $orderItem->id,
                        'topping_id' => $topping['id'],
                        'topping_name' => $topping['name'],
                    ]);
                }
            }

            // Save Address if delivery
            if ($request->delivery_method === 'delivery') {
                Address::create([
                    'order_id' => $order->id,
                    'user_id' => $user->id,
                    'province' => $request->province,
                    'city' => $request->city,
                    'district' => $request->district,
                    'subdistrict' => $request->subdistrict,
                    'street_name' => $request->street_name,
                    'house_number' => $request->house_number,
                    'rt' => $request->rt,
                    'rw' => $request->rw,
                    'postal_code' => $request->postal_code,
                    'landmark' => $request->landmark,
                    'notes' => $request->address_notes,
                ]);
            }

            // Create initial payment record
            Payment::create([
                'order_id' => $order->id,
                'payment_method' => $paymentMethod,
                'amount' => $totalAmount,
                'bank_name' => $paymentMethod === 'transfer' ? Setting::get('bca_bank_name', 'BCA') : null,
                'account_number' => $paymentMethod === 'transfer' ? Setting::get('bca_account_number', '3310782920') : null,
                'account_holder' => $paymentMethod === 'transfer' ? Setting::get('bca_account_name', 'NIAL KITCHEN') : null,
                'status' => $paymentStatus,
            ]);

            // Record Initial Order Status History
            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'pending',
                'description' => 'Pesanan berhasil dibuat oleh pelanggan.',
                'created_by' => $user->id,
            ]);

            // Clear only ordered Cart items
            foreach ($targetCartItems as $cartItem) {
                $cartItem->toppings()->detach();
                $cartItem->delete();
            }

            return $order;
        });

        // 4. Send Notifications
        // Customer notification
        $user->notify(new OrderStatusUpdatedNotification(
            $order,
            'Pesanan Berhasil Dibuat',
            'Pesanan Anda ' . $order->order_number . ' telah tercatat. ' . ($paymentMethod === 'transfer' ? 'Silakan lakukan transfer BCA dan unggah bukti pembayaran.' : 'Pembayaran dilakukan secara tunai saat pesanan diterima.')
        ));

        // Admin notifications
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            $admin->notify(new NewOrderAdminNotification($order));
        }

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibuat!',
            'data' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'total_amount' => $order->total_amount,
                'payment_method' => $order->payment_method,
                'payment_status' => $order->payment_status,
                'needed_date' => $order->needed_date->format('Y-m-d'),
            ],
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $orders = Order::with(['items.toppings', 'payment'])
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function show(Request $request, string $identifier): JsonResponse
    {
        $user = $request->user();

        // Identifier can be order_number or id
        $query = Order::with([
            'items.toppings',
            'payment',
            'address',
            'statusHistories.creator',
        ]);

        if (is_numeric($identifier)) {
            $query->where('id', $identifier);
        } else {
            $query->where('order_number', $identifier);
        }

        $order = $query->firstOrFail();

        // Enforce authorization: non-admin cannot view someone else's order
        if (!$user->isAdmin() && $order->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk melihat pesanan ini.',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }

    public function cancel(Request $request, string $identifier): JsonResponse
    {
        $user = $request->user();

        $query = Order::where('user_id', $user->id);
        if (is_numeric($identifier)) {
            $query->where('id', $identifier);
        } else {
            $query->where('order_number', $identifier);
        }

        $order = $query->firstOrFail();

        // Only pending orders can be cancelled by customer
        if (!in_array($order->status, ['pending'])) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan tidak dapat dibatalkan karena sudah dalam status ' . $order->status . '.',
            ], 422);
        }

        DB::transaction(function () use ($order, $user) {
            $order->update([
                'status' => 'cancelled',
                'rejection_reason' => 'Dibatalkan oleh pelanggan',
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'cancelled',
                'description' => 'Pesanan dibatalkan oleh pelanggan.',
                'created_by' => $user->id,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Pesanan berhasil dibatalkan.',
        ]);
    }
}
