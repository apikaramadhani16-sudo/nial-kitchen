<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class PaymentRejectedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Order $order,
        public string $reason
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'payment_rejected',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'title' => 'Pembayaran Ditolak',
            'message' => 'Bukti pembayaran pesanan ' . $this->order->order_number . ' ditolak. Alasan: ' . $this->reason . '. Silakan unggah ulang bukti transfer yang valid.',
            'url' => '/orders/' . $this->order->order_number,
        ];
    }
}
