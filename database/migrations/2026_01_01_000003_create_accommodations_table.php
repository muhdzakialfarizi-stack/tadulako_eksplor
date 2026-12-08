<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('accommodations', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('regency', 120)->index();
            $table->enum('type', ['Hotel', 'Homestay', 'Resort', 'Villa', 'Guesthouse'])->index();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->unsignedInteger('price_per_night_min');
            $table->unsignedInteger('price_per_night_max');
            $table->decimal('rating', 2, 1)->default(4.3);
            $table->string('contact_phone', 40)->nullable();
            $table->text('address')->nullable();
            $table->unsignedInteger('click_count')->default(0)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('accommodations');
    }
};
