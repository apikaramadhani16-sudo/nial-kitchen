<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PaymentVerifiedNotification extends Notification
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
        return [
            'type' => 'payment_verified',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'title' => 'Pembayaran Terverifikasi!',
            'message' => 'Pembayaran transfer untuk pesanan ' . $this->order->order_number . ' telah diverifikasi oleh admin. Pesanan Anda segera disiapkan.',
            'url' => '/orders/' . $this->order->order_number,
        ];
    }
}
