<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Notifications\OrderStatusUpdatedNotification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderManagementController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['payment', 'items.toppings'])
            ->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->payment_status);
        }

        if ($request->filled('payment_method')) {
            $query->where('payment_method', $request->payment_method);
        }

        if ($request->filled('date')) {
            $query->whereDate('needed_date', $request->date);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('order_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_phone', 'like', "%{$search}%")
                  ->orWhere('customer_email', 'like', "%{$search}%");
            });
        }

        $perPage = $request->input('per_page', 15);
        $orders = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    public function show($id): JsonResponse
    {
        $order = Order::with([
            'user',
            'items.toppings',
            'payment.verifier',
            'address',
            'statusHistories.creator',
        ])->where(function ($q) use ($id) {
            $q->where('id', $id)->orWhere('order_number', $id);
        })->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $order,
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, $id): JsonResponse
    {
        $admin = $request->user();
        $order = Order::with('user')->where(function ($q) use ($id) {
            $q->where('id', $id)->orWhere('order_number', $id);
        })->firstOrFail();

        $oldStatus = $order->status;
        $newStatus = $request->status;

        $statusDescriptions = [
            'pending' => 'Pesanan menunggu tindak lanjut admin.',
            'confirmed' => 'Pesanan telah dikonfirmasi oleh NIAL KITCHEN.',
            'processing' => 'Pesanan pie buah sedang dibuat dan dipanggang di dapur.',
            'ready_for_pickup' => 'Pesanan pie buah telah matang dan siap diambil di toko.',
            'out_for_delivery' => 'Pesanan pie buah sedang dalam perjalanan diantar oleh kurir ke alamat Anda.',
            'completed' => 'Pesanan pie buah telah selesai dan diterima dengan baik. Terima kasih!',
            'cancelled' => 'Pesanan dibatalkan.',
        ];

        $description = $request->description ?: ($statusDescriptions[$newStatus] ?? "Status pesanan diubah menjadi {$newStatus}");

        DB::transaction(function () use ($order, $newStatus, $description, $admin) {
            $order->update(['status' => $newStatus]);

            // If cash payment and completed, mark payment as paid
            if ($order->payment_method === 'cash' && $newStatus === 'completed' && $order->payment_status !== 'paid') {
                $order->update(['payment_status' => 'paid']);
                if ($order->payment) {
                    $order->payment->update(['status' => 'paid']);
                }
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => $newStatus,
                'description' => $description,
                'created_by' => $admin->id,
            ]);
        });

        $statusLabels = [
            'pending' => 'Menunggu Konfirmasi',
            'confirmed' => 'Dikonfirmasi',
            'processing' => 'Sedang Diproses',
            'ready_for_pickup' => 'Siap Diambil',
            'out_for_delivery' => 'Sedang Diantar',
            'completed' => 'Selesai',
            'cancelled' => 'Dibatalkan',
        ];

        // Notify customer
        if ($order->user) {
            $label = $statusLabels[$newStatus] ?? ucfirst(str_replace('_', ' ', $newStatus));
            $order->user->notify(new OrderStatusUpdatedNotification(
                $order,
                "Status Pesanan: " . $label,
                $description
            ));
        }

        return response()->json([
            'success' => true,
            'message' => "Status pesanan berhasil diperbarui menjadi {$newStatus}.",
            'data' => [
                'status' => $order->status,
                'payment_status' => $order->payment_status,
            ],
        ]);
    }
}
