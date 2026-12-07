<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $startDate = $request->query('start_date', Carbon::now('Asia/Jakarta')->startOfMonth()->toDateString());
        $endDate = $request->query('end_date', Carbon::now('Asia/Jakarta')->endOfDay()->toDateString());

        $query = Order::whereBetween('created_at', [
            Carbon::parse($startDate)->startOfDay(),
            Carbon::parse($endDate)->endOfDay(),
        ]);

        // Total orders & revenue
        $totalOrders = (clone $query)->count();
        $paidOrders = (clone $query)->where('payment_status', 'paid')->count();
        $totalRevenue = (clone $query)->where('payment_status', 'paid')->sum('total_amount');

        // Total Pies Sold
        $totalPiesSold = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereBetween('orders.created_at', [
                Carbon::parse($startDate)->startOfDay(),
                Carbon::parse($endDate)->endOfDay(),
            ])
            ->where('orders.status', '!=', 'cancelled')
            ->sum('order_items.quantity');

        // Breakdown by payment method
        $paymentMethods = (clone $query)
            ->select('payment_method', DB::raw('count(*) as count'), DB::raw('sum(total_amount) as total'))
            ->groupBy('payment_method')
            ->get();

        // Breakdown by order status
        $statusBreakdown = (clone $query)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        // Daily breakdown
        $dailyBreakdown = (clone $query)
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('count(*) as order_count'),
                DB::raw('sum(case when payment_status = "paid" then total_amount else 0 end) as revenue')
            )
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => [
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'total_orders' => $totalOrders,
                    'paid_orders' => $paidOrders,
                    'total_revenue' => (int) $totalRevenue,
                    'total_pies_sold' => (int) $totalPiesSold,
                ],
                'payment_methods' => $paymentMethods,
                'status_breakdown' => $statusBreakdown,
                'daily_breakdown' => $dailyBreakdown,
            ],
        ]);
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $startDate = $request->query('start_date', Carbon::now('Asia/Jakarta')->startOfMonth()->toDateString());
        $endDate = $request->query('end_date', Carbon::now('Asia/Jakarta')->endOfDay()->toDateString());

        $orders = Order::with('items')
            ->whereBetween('created_at', [
                Carbon::parse($startDate)->startOfDay(),
                Carbon::parse($endDate)->endOfDay(),
            ])
            ->orderBy('created_at', 'desc')
            ->get();

        $fileName = "laporan-penjualan-nial-kitchen_{$startDate}_{$endDate}.csv";

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($orders) {
            $handle = fopen('php://output', 'w');
            // Add UTF-8 BOM
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            // Header
            fputcsv($handle, [
                'Nomor Pesanan',
                'Tanggal Pemesanan',
                'Tanggal Dibutuhkan',
                'Pelanggan',
                'WhatsApp',
                'Email',
                'Metode Pengantaran',
                'Jumlah Pie',
                'Subtotal',
                'Ongkir',
                'Total Pembayaran',
                'Metode Bayar',
                'Status Bayar',
                'Status Pesanan',
            ]);

            foreach ($orders as $order) {
                $pieQuantity = $order->items->sum('quantity');

                fputcsv($handle, [
                    $order->order_number,
                    $order->created_at->format('Y-m-d H:i'),
                    $order->needed_date ? $order->needed_date->format('Y-m-d') : '-',
                    $order->customer_name,
                    $order->customer_phone,
                    $order->customer_email,
                    $order->delivery_method === 'delivery' ? 'Diantar ke Rumah' : 'Ambil Sendiri',
                    $pieQuantity,
                    $order->subtotal,
                    $order->delivery_fee,
                    $order->total_amount,
                    strtoupper($order->payment_method),
                    strtoupper($order->payment_status),
                    strtoupper($order->status),
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }
}
