<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DailyOrderLimit;
use App\Models\Order;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Topping;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        $products = Product::where('is_active', true)->get();

        return response()->json([
            'success' => true,
            'data' => $products,
        ]);
    }

    public function show($id): JsonResponse
    {
        $product = Product::where('is_active', true)->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $product,
        ]);
    }

    public function toppings(): JsonResponse
    {
        $toppings = Topping::where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $toppings,
        ]);
    }

    public function settings(): JsonResponse
    {
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'data' => $settings,
        ]);
    }

    public function checkAvailability(Request $request): JsonResponse
    {
        $date = $request->query('date');

        if (!$date) {
            return response()->json([
                'success' => false,
                'message' => 'Parameter tanggal wajib disertakan.',
            ], 422);
        }

        $minDate = Carbon::now('Asia/Jakarta')->addDay()->startOfDay();
        $targetDate = Carbon::parse($date, 'Asia/Jakarta')->startOfDay();

        if ($targetDate->lt($minDate)) {
            return response()->json([
                'success' => false,
                'available' => false,
                'message' => 'Pemesanan harus minimal H-1 (mulai besok WIB).',
            ]);
        }

        // Check if date has custom limit
        $limit = DailyOrderLimit::where('date', $date)->first();

        if ($limit && $limit->is_closed) {
            return response()->json([
                'success' => true,
                'available' => false,
                'message' => 'Kapasitas produksi penuh atau pesanan untuk tanggal ini ditutup.',
            ]);
        }

        $maxCapacity = $limit ? $limit->max_capacity : (int) Setting::get('daily_production_capacity', 100);

        // Count total pies ordered for this date
        $currentOrderedPies = Order::where('needed_date', $date)
            ->where('status', '!=', 'cancelled')
            ->join('order_items', 'orders.id', '=', 'order_items.order_id')
            ->sum('order_items.quantity');

        $availableSlots = max(0, $maxCapacity - $currentOrderedPies);

        return response()->json([
            'success' => true,
            'available' => $availableSlots > 0,
            'max_capacity' => $maxCapacity,
            'current_ordered' => $currentOrderedPies,
            'available_slots' => $availableSlots,
        ]);
    }
}
