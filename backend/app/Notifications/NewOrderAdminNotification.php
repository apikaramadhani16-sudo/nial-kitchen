<?php

namespace App\Notifications;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NewOrderAdminNotification extends Notification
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
            'type' => 'new_order_admin',
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'customer_name' => $this->order->customer_name,
            'total_amount' => $this->order->total_amount,
            'payment_method' => $this->order->payment_method,
            'title' => 'Pesanan Baru Masuk!',
            'message' => 'Pesanan baru ' . $this->order->order_number . ' dari ' . $this->order->customer_name . ' sebesar Rp' . number_format($this->order->total_amount, 0, ',', '.') . ' (' . strtoupper($this->order->payment_method) . ')',
            'url' => '/admin/orders/' . $this->order->id,
        ];
    }
}
