<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectPaymentRequest;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Notifications\PaymentRejectedNotification;
use App\Notifications\PaymentVerifiedNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentVerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status', 'waiting_verification');

        $query = Payment::with(['order.user', 'verifier'])
            ->orderBy('created_at', 'desc');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $payments = $query->paginate(15);

        return response()->json([
            'success' => true,
            'data' => $payments,
        ]);
    }

    public function show($id): JsonResponse
    {
        $payment = Payment::with(['order.user', 'order.items.toppings', 'verifier'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $payment,
        ]);
    }

    public function verify(Request $request, $id): JsonResponse
    {
        $admin = $request->user();
        $payment = Payment::with('order.user')->where('id', $id)->orWhere('order_id', $id)->firstOrFail();
        $order = $payment->order;

        if ($payment->status === 'verified') {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran ini sudah berstatus LUNAS (terverifikasi) sebelumnya.',
            ], 422);
        }

        DB::transaction(function () use ($payment, $order, $admin) {
            $now = Carbon::now('Asia/Jakarta');

            $payment->update([
                'status' => 'verified',
                'verified_by' => $admin->id,
                'verified_at' => $now,
                'rejection_reason' => null,
            ]);

            $order->update([
                'payment_status' => 'paid',
                'status' => $order->status === 'pending' ? 'confirmed' : $order->status,
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => $order->status,
                'description' => 'Pembayaran transfer telah diverifikasi dan diterima oleh Admin (' . $admin->name . ').',
                'created_by' => $admin->id,
            ]);
        });

        // Notify customer
        if ($order->user) {
            $order->user->notify(new PaymentVerifiedNotification($order));
        }

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran transfer pesanan ' . $order->order_number . ' berhasil diverifikasi dan disetujui (LUNAS).',
        ]);
    }

    public function reject(RejectPaymentRequest $request, $id): JsonResponse
    {
        $admin = $request->user();
        $payment = Payment::with('order.user')->where('id', $id)->orWhere('order_id', $id)->firstOrFail();
        $order = $payment->order;
        $reason = $request->reason;

        if ($payment->status === 'verified') {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran yang sudah berstatus LUNAS tidak dapat ditolak.',
            ], 422);
        }

        DB::transaction(function () use ($payment, $order, $admin, $reason) {
            $now = Carbon::now('Asia/Jakarta');

            $payment->update([
                'status' => 'rejected',
                'verified_by' => $admin->id,
                'verified_at' => $now,
                'rejection_reason' => $reason,
            ]);

            $order->update([
                'payment_status' => 'rejected',
                'rejection_reason' => $reason,
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => $order->status,
                'description' => 'Bukti transfer ditolak oleh Admin. Alasan: ' . $reason,
                'created_by' => $admin->id,
            ]);
        });

        // Notify customer
        if ($order->user) {
            $order->user->notify(new PaymentRejectedNotification($order, $reason));
        }

        return response()->json([
            'success' => true,
            'message' => 'Bukti pembayaran ditolak. Pemberitahuan telah dikirimkan kepada pelanggan.',
        ]);
    }
}
