<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PaymentProofUploadedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Order $order
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $payment = $this->order->payment;
        $bcaNumber = \App\Models\Setting::get('bca_account_number', '3310782920');

        return [
            'type' => 'payment_proof_uploaded',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'customer_name' => $this->order->customer_name,
            'amount' => (int) $this->order->total_amount,
            'destination_account' => $bcaNumber,
            'payment_id' => $payment?->id,
            'proof_image' => $payment?->proof_image,
            'uploaded_at' => $payment?->payment_date ? $payment->payment_date->toIso8601String() : now()->toIso8601String(),
            'payment_status' => $payment?->status ?? 'waiting_verification',
            'title' => 'Bukti Transfer Diunggah',
            'message' => 'Bukti pembayaran untuk pesanan ' . $this->order->order_number . ' telah diunggah dan sedang menunggu verifikasi admin.',
            'url' => '/orders/' . $this->order->order_number,
        ];
    }
}
