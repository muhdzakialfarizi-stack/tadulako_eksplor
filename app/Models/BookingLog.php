<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingLog extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'booking_id',
        'action',
        'old_visit_date',
        'new_visit_date',
        'notes',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'old_visit_date' => 'date:Y-m-d',
            'new_visit_date' => 'date:Y-m-d',
            'created_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
