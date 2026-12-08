<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('booking_code', 40)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('destination_id')->constrained('destinations')->cascadeOnDelete();
            $table->date('visit_date')->index();
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('unit_price');
            $table->unsignedBigInteger('total_amount');
            $table->unsignedBigInteger('platform_commission');
            $table->unsignedBigInteger('partner_net_amount');
            $table->enum('payment_status', ['pending', 'paid', 'expired', 'failed', 'refunded'])->default('pending')->index();
            $table->string('payment_method', 50)->nullable()->index();
            $table->string('midtrans_snap_token')->nullable();
            $table->string('midtrans_transaction_id')->nullable();
            $table->enum('booking_status', ['active', 'checked_in', 'cancelled', 'rescheduled', 'no_show'])->default('active')->index();
            $table->timestamp('checked_in_at')->nullable();
            $table->foreignId('checked_in_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('simaksi_agreed')->default(false);
            $table->string('emergency_contact', 80)->nullable();
            $table->string('cancel_reason')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            $table->index(['destination_id', 'visit_date', 'payment_status'], 'bookings_quota_lookup_idx');
            $table->index(['created_at', 'payment_status'], 'bookings_analytics_date_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
