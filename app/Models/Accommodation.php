<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Accommodation extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'regency',
        'type',
        'latitude',
        'longitude',
        'price_per_night_min',
        'price_per_night_max',
        'rating',
        'contact_phone',
        'address',
        'click_count',
    ];

    protected function casts(): array
    {
        return [
            'latitude' => 'float',
            'longitude' => 'float',
            'price_per_night_min' => 'integer',
            'price_per_night_max' => 'integer',
            'rating' => 'float',
            'click_count' => 'integer',
        ];
    }
}
