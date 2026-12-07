<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = Carbon::today('Asia/Jakarta');

        // Statistics
        $totalOrders = Order::count();
        $newOrders = Order::where('status', 'pending')->count();
        $waitingVerification = Payment::where('status', 'waiting_verification')->count();
        $processing = Order::where('status', 'processing')->count();
        $readyForPickup = Order::where('status', 'ready_for_pickup')->count();
        $outForDelivery = Order::where('status', 'out_for_delivery')->count();
        $completed = Order::where('status', 'completed')->count();
        $totalCustomers = User::where('role', 'customer')->count();

        // Revenue: from orders with paid status
        $totalRevenue = Order::where('payment_status', 'paid')->sum('total_amount');
        $todayRevenue = Order::where('payment_status', 'paid')
            ->whereDate('created_at', $today)
            ->sum('total_amount');

        // Total Pies Sold
        $totalPiesSold = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->where('orders.status', '!=', 'cancelled')
            ->sum('order_items.quantity');

        // Daily Sales Chart (Last 7 Days)
        $dailySales = [];
        for ($i = 6; $i >= 0; $i--) {
            $date = Carbon::now('Asia/Jakarta')->subDays($i)->format('Y-m-d');
            $dayLabel = Carbon::now('Asia/Jakarta')->subDays($i)->isoFormat('dddd');

            $amount = Order::where('payment_status', 'paid')
                ->whereDate('created_at', $date)
                ->sum('total_amount');

            $orderCount = Order::whereDate('created_at', $date)->count();

            $dailySales[] = [
                'date' => $date,
                'label' => Carbon::now('Asia/Jakarta')->subDays($i)->format('d M'),
                'day' => $dayLabel,
                'revenue' => (int) $amount,
                'orders' => $orderCount,
            ];
        }

        // Recent 5 Orders
        $recentOrders = Order::with('payment')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'total_orders' => $totalOrders,
                    'new_orders' => $newOrders,
                    'waiting_verification' => $waitingVerification,
                    'processing' => $processing,
                    'ready_for_pickup' => $readyForPickup,
                    'out_for_delivery' => $outForDelivery,
                    'completed' => $completed,
                    'total_revenue' => (int) $totalRevenue,
                    'today_revenue' => (int) $todayRevenue,
                    'total_customers' => $totalCustomers,
                    'total_pies_sold' => (int) $totalPiesSold,
                ],
                'daily_sales' => $dailySales,
                'recent_orders' => $recentOrders,
            ],
        ]);
    }
}
