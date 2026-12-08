<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('partner_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('external_code', 30)->nullable()->unique();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('regency', 120)->index();
            $table->string('category', 120)->index();
            $table->text('description')->nullable();
            $table->text('address_detail')->nullable();
            $table->json('facilities')->nullable();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->unsignedInteger('ticket_price')->default(15000);
            $table->unsignedInteger('daily_quota')->default(100);
            $table->boolean('is_mountain')->default(false)->index();
            $table->enum('mountain_status', ['open', 'caution', 'closed'])->nullable();
            $table->unsignedInteger('elevation_mdpl')->nullable();
            $table->boolean('requires_simaksi')->default(false);
            $table->boolean('has_onsite_lodging')->default(false)->index();
            $table->json('onsite_lodging_info')->nullable();
            $table->decimal('distance_from_palu_km', 8, 2)->default(0);
            $table->string('image_url')->nullable();
            $table->string('source_document')->nullable();
            $table->string('source_url')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('destinations');
    }
};
