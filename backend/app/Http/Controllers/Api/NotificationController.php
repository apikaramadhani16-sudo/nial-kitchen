<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->orderBy('created_at', 'desc')
            ->limit(30)
            ->get();

        $bcaNumber = \App\Models\Setting::get('bca_account_number', '3310782920');

        $notifications->transform(function ($n) use ($bcaNumber) {
            $data = $n->data;
            $orderId = $data['order_id'] ?? null;
            if ($orderId) {
                $order = \App\Models\Order::with(['items.toppings', 'payment.verifier', 'address'])->find($orderId);
                if ($order) {
                    $p = $order->payment;
                    $data['order_number'] = $order->order_number;
                    $data['customer_name'] = $order->customer_name;
                    $data['customer_phone'] = $order->customer_phone;
                    $data['customer_email'] = $order->customer_email;
                    $data['needed_date'] = $order->needed_date ? $order->needed_date->format('Y-m-d') : null;
                    $data['delivery_method'] = $order->delivery_method;
                    $data['customer_notes'] = $order->customer_notes;
                    $data['subtotal'] = (int) $order->subtotal;
                    $data['delivery_fee'] = (int) $order->delivery_fee;
                    $data['total_amount'] = (int) $order->total_amount;
                    $data['amount'] = (int) $order->total_amount;
                    $data['order_status'] = $order->status;
                    $data['payment_method'] = $order->payment_method;
                    $data['destination_account'] = $bcaNumber;

                    // Address details if delivery
                    if ($order->address) {
                        $addr = $order->address;
                        $data['address'] = [
                            'province' => $addr->province,
                            'city' => $addr->city,
                            'district' => $addr->district,
                            'subdistrict' => $addr->subdistrict,
                            'street_name' => $addr->street_name,
                            'house_number' => $addr->house_number,
                            'rt' => $addr->rt,
                            'rw' => $addr->rw,
                            'postal_code' => $addr->postal_code,
                            'landmark' => $addr->landmark,
                            'notes' => $addr->notes,
                        ];
                    }

                    // Items with toppings
                    $data['items'] = $order->items->map(function ($item) {
                        return [
                            'id' => $item->id,
                            'product_name' => $item->product_name,
                            'quantity' => $item->quantity,
                            'unit_price' => (int) $item->unit_price,
                            'subtotal' => (int) $item->subtotal,
                            'toppings' => $item->toppings->map(fn($t) => $t->topping_name)->all(),
                        ];
                    })->all();

                    // Payment details
                    if ($p) {
                        $data['payment_id'] = $p->id;
                        $data['payment_status'] = $p->status;
                        $data['proof_image'] = $p->proof_image;
                        $data['uploaded_at'] = $p->payment_date ? $p->payment_date->toIso8601String() : null;
                        $data['verified_by_name'] = $p->verifier?->name;
                        $data['verified_at'] = $p->verified_at ? $p->verified_at->toIso8601String() : null;
                        $data['rejection_reason'] = $p->rejection_reason;
                    }
                }
            }
            $n->setAttribute('data', $data);
            return $n;
        });

        // Deduplicate notifications of the same type for the same order (guarantees exactly 1 notification)
        $uniqueNotifications = $notifications->unique(function ($item) {
            $data = $item->data;
            if (!empty($data['order_id']) && !empty($data['type'])) {
                return $data['type'] . '_' . $data['order_id'];
            }
            return $item->id;
        })->values();

        $unreadCount = $user->unreadNotifications()
            ->get()
            ->unique(function ($item) {
                $data = $item->data;
                if (!empty($data['order_id']) && !empty($data['type'])) {
                    return $data['type'] . '_' . $data['order_id'];
                }
                return $item->id;
            })
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'notifications' => $uniqueNotifications,
                'unread_count' => $unreadCount,
            ],
        ]);
    }

    public function markAsRead(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        $notification = $user->notifications()->findOrFail($id);
        $notification->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Notifikasi ditandai sudah dibaca.',
        ]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->unreadNotifications->markAsRead();

        return response()->json([
            'success' => true,
            'message' => 'Semua notifikasi ditandai sudah dibaca.',
        ]);
    }
}
