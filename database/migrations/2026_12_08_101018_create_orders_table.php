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
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->string('order_code')->unique();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('product_type');
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_whatsapp');
            $table->date('departure_date');
            $table->unsignedSmallInteger('duration_days');
            $table->string('delivery_method');
            $table->text('delivery_address')->nullable();
            $table->string('currency_code', 3)->default('IDR');
            $table->decimal('exchange_rate', 14, 6)->default(1);
            $table->unsignedBigInteger('subtotal_idr');
            $table->unsignedBigInteger('deposit_idr')->default(0);
            $table->unsignedBigInteger('total_idr');
            $table->string('payment_status')->default('PENDING')->index();
            $table->string('fulfillment_status')->default('WAITING')->index();
            $table->string('fulfillment_code')->nullable();
            $table->string('snap_token')->nullable();
            $table->string('midtrans_transaction_id')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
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
