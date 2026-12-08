<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VehicleRecommendation extends Model
{
    use HasFactory;

    protected $fillable = [
        'destination_id',
        'transit_hub',
        'vehicle_type',
        'estimated_distance_km',
        'estimated_duration',
        'estimated_cost_rp',
        'road_condition_note',
    ];

    protected function casts(): array
    {
        return [
            'estimated_distance_km' => 'float',
            'estimated_cost_rp' => 'integer',
        ];
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }
}
