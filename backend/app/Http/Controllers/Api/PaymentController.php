<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Payment\UploadPaymentProofRequest;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\User;
use App\Notifications\PaymentProofUploadedNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function uploadProof(UploadPaymentProofRequest $request, string $identifier): JsonResponse
    {
        $user = $request->user();

        $query = Order::where('user_id', $user->id);
        if (is_numeric($identifier)) {
            $query->where('id', $identifier);
        } else {
            $query->where('order_number', $identifier);
        }

        $order = $query->firstOrFail();

        if ($order->payment_method !== 'transfer') {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini menggunakan metode pembayaran tunai, tidak memerlukan bukti transfer.',
            ], 422);
        }

        // Store file safely with random unique filename
        $file = $request->file('proof_image');
        $extension = $file->getClientOriginalExtension();
        $fileName = 'proof_' . $order->order_number . '_' . Str::random(16) . '.' . $extension;

        $path = $file->storeAs('payment-proofs', $fileName, 'public');

        $payment = Payment::firstOrNew(['order_id' => $order->id]);
        $payment->payment_method = 'transfer';
        $payment->amount = $order->total_amount;
        $payment->proof_image = '/storage/' . $path;
        $payment->account_holder = $request->account_holder ?? $payment->account_holder;
        $payment->bank_name = $request->bank_name ?? 'BCA';
        $payment->notes = $request->notes ?? $payment->notes;
        $payment->payment_date = Carbon::now('Asia/Jakarta');
        $payment->status = 'waiting_verification';
        $payment->rejection_reason = null; // reset any previous rejection reason
        $payment->save();

        $order->update([
            'payment_status' => 'waiting_verification',
        ]);

        OrderStatusHistory::create([
            'order_id' => $order->id,
            'status' => $order->status,
            'description' => 'Bukti pembayaran transfer telah diunggah oleh pelanggan. Menunggu verifikasi admin.',
            'created_by' => $user->id,
        ]);

        // Send Notification to Admins (prevent double notifications, remove any duplicate for this order)
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            $admin->notifications()
                ->where('data->type', 'payment_proof_uploaded')
                ->where('data->order_id', $order->id)
                ->delete();

            $admin->notify(new PaymentProofUploadedNotification($order));
        }

        // Only notify customer if customer is NOT already in the admin list
        if ($user->role !== 'admin' && !$admins->contains('id', $user->id)) {
            $user->notifications()
                ->where('data->type', 'payment_proof_uploaded')
                ->where('data->order_id', $order->id)
                ->delete();

            $user->notify(new PaymentProofUploadedNotification($order));
        }

        return response()->json([
            'success' => true,
            'message' => 'Bukti transfer berhasil diunggah! Mohon menunggu verifikasi dari admin kami.',
            'data' => [
                'proof_image' => $payment->proof_image,
                'status' => $payment->status,
                'payment_date' => $payment->payment_date,
            ],
        ]);
    }

    public function show(Request $request, string $identifier): JsonResponse
    {
        $user = $request->user();

        $query = Order::query();
        if (is_numeric($identifier)) {
            $query->where('id', $identifier);
        } else {
            $query->where('order_number', $identifier);
        }

        $order = $query->firstOrFail();

        if (!$user->isAdmin() && $order->user_id !== $user->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki hak akses untuk data pembayaran ini.',
            ], 403);
        }

        $payment = Payment::where('order_id', $order->id)->first();

        return response()->json([
            'success' => true,
            'data' => $payment,
        ]);
    }
}
