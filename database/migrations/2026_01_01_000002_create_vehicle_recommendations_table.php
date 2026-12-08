<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vehicle_recommendations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('destination_id')->constrained('destinations')->cascadeOnDelete();
            $table->string('transit_hub');
            $table->enum('vehicle_type', ['MPV', 'SUV_4x4', 'Speedboat', 'Ferry', 'Motor_Trail'])->index();
            $table->decimal('estimated_distance_km', 8, 2)->default(0);
            $table->string('estimated_duration', 80);
            $table->unsignedInteger('estimated_cost_rp');
            $table->text('road_condition_note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vehicle_recommendations');
    }
};
