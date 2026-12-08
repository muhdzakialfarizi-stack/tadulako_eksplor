<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Destination extends Model
{
    use HasFactory;

    protected $fillable = [
        'partner_id',
        'external_code',
        'name',
        'slug',
        'regency',
        'category',
        'description',
        'address_detail',
        'facilities',
        'latitude',
        'longitude',
        'ticket_price',
        'daily_quota',
        'is_mountain',
        'mountain_status',
        'elevation_mdpl',
        'requires_simaksi',
        'has_onsite_lodging',
        'onsite_lodging_info',
        'distance_from_palu_km',
        'image_url',
        'source_document',
        'source_url',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'facilities' => 'array',
            'onsite_lodging_info' => 'array',
            'latitude' => 'float',
            'longitude' => 'float',
            'distance_from_palu_km' => 'float',
            'ticket_price' => 'integer',
            'daily_quota' => 'integer',
            'elevation_mdpl' => 'integer',
            'is_mountain' => 'boolean',
            'requires_simaksi' => 'boolean',
            'has_onsite_lodging' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function partner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'partner_id');
    }

    public function vehicleRecommendations(): HasMany
    {
        return $this->hasMany(VehicleRecommendation::class);
    }

    public function primaryVehicleRecommendation(): HasOne
    {
        return $this->hasOne(VehicleRecommendation::class)->oldestOfMany();
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
