<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number', 32)->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('customer_name');
            $table->string('customer_phone', 25);
            $table->string('customer_email');
            $table->enum('delivery_method', ['delivery', 'pickup'])->default('pickup');
            $table->date('needed_date');
            $table->unsignedInteger('subtotal');
            $table->unsignedInteger('delivery_fee')->default(0);
            $table->unsignedInteger('total_amount');
            $table->enum('payment_method', ['cash', 'transfer'])->default('cash');
            $table->enum('payment_status', ['unpaid', 'waiting_verification', 'paid', 'rejected'])->default('unpaid');
            $table->enum('status', [
                'pending',
                'confirmed',
                'processing',
                'ready_for_pickup',
                'out_for_delivery',
                'completed',
                'cancelled'
            ])->default('pending');
            $table->text('customer_notes')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->timestamps();

            $table->index('needed_date');
            $table->index('status');
            $table->index('payment_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
