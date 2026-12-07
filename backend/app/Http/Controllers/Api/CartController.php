<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\AddToCartRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CartController extends Controller
{
    private function getOrCreateCart(int $userId): Cart
    {
        return Cart::firstOrCreate(['user_id' => $userId]);
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $cart = Cart::with(['items.product', 'items.toppings'])
            ->where('user_id', $user->id)
            ->first();

        if (!$cart) {
            return response()->json([
                'success' => true,
                'data' => [
                    'items' => [],
                    'total_items' => 0,
                    'total_quantity' => 0,
                    'total_price' => 0,
                ],
            ]);
        }

        $items = $cart->items->map(function ($item) {
            $unitPrice = $item->product ? $item->product->price : 0;
            $subtotal = $unitPrice * $item->quantity;

            return [
                'id' => $item->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product ? $item->product->name : 'Produk',
                'product_image' => $item->product ? $item->product->image : null,
                'unit_price' => $unitPrice,
                'quantity' => $item->quantity,
                'subtotal' => $subtotal,
                'toppings' => $item->toppings->map(function ($topping) {
                    return [
                        'id' => $topping->id,
                        'name' => $topping->name,
                        'slug' => $topping->slug,
                        'image' => $topping->image,
                    ];
                }),
            ];
        });

        $totalQuantity = $items->sum('quantity');
        $totalPrice = $items->sum('subtotal');

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $cart->id,
                'items' => $items,
                'total_items' => $items->count(),
                'total_quantity' => $totalQuantity,
                'total_price' => $totalPrice,
            ],
        ]);
    }

    public function addItem(AddToCartRequest $request): JsonResponse
    {
        $user = $request->user();
        $cart = $this->getOrCreateCart($user->id);

        $product = Product::where('is_active', true)->findOrFail($request->product_id);
        $toppingIds = $request->topping_ids;
        sort($toppingIds);

        // Check if an existing cart item has the exact same product and topping combination
        $existingItem = null;
        $cartItems = CartItem::with('toppings')
            ->where('cart_id', $cart->id)
            ->where('product_id', $product->id)
            ->get();

        foreach ($cartItems as $item) {
            $itemToppingIds = $item->toppings->pluck('id')->all();
            sort($itemToppingIds);

            if ($itemToppingIds === $toppingIds) {
                $existingItem = $item;
                break;
            }
        }

        DB::transaction(function () use ($existingItem, $cart, $product, $toppingIds, $request) {
            if ($existingItem) {
                $existingItem->increment('quantity', $request->quantity);
            } else {
                $newItem = CartItem::create([
                    'cart_id' => $cart->id,
                    'product_id' => $product->id,
                    'quantity' => $request->quantity,
                ]);

                $newItem->toppings()->sync($toppingIds);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Pie buah berhasil ditambahkan ke keranjang!',
        ], 201);
    }

    public function updateItem(UpdateCartItemRequest $request, $id): JsonResponse
    {
        $user = $request->user();
        $cart = $this->getOrCreateCart($user->id);

        $cartItem = CartItem::where('cart_id', $cart->id)->findOrFail($id);
        $cartItem->update(['quantity' => $request->quantity]);

        return response()->json([
            'success' => true,
            'message' => 'Jumlah pie buah diperbarui.',
            'data' => [
                'id' => $cartItem->id,
                'quantity' => $cartItem->quantity,
            ],
        ]);
    }

    public function removeItem(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $cart = $this->getOrCreateCart($user->id);

        $cartItem = CartItem::where('cart_id', $cart->id)->findOrFail($id);
        $cartItem->toppings()->detach();
        $cartItem->delete();

        return response()->json([
            'success' => true,
            'message' => 'Item berhasil dihapus dari keranjang.',
        ]);
    }

    public function clear(Request $request): JsonResponse
    {
        $user = $request->user();
        $cart = Cart::where('user_id', $user->id)->first();

        if ($cart) {
            foreach ($cart->items as $item) {
                $item->toppings()->detach();
                $item->delete();
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Keranjang berhasil dikosongkan.',
        ]);
    }
}
