<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_code',
        'user_id',
        'destination_id',
        'visit_date',
        'quantity',
        'unit_price',
        'total_amount',
        'platform_commission',
        'partner_net_amount',
        'payment_status',
        'payment_method',
        'midtrans_snap_token',
        'midtrans_transaction_id',
        'booking_status',
        'checked_in_at',
        'checked_in_by',
        'simaksi_agreed',
        'emergency_contact',
        'cancel_reason',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'visit_date' => 'date:Y-m-d',
            'quantity' => 'integer',
            'unit_price' => 'integer',
            'total_amount' => 'integer',
            'platform_commission' => 'integer',
            'partner_net_amount' => 'integer',
            'checked_in_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'simaksi_agreed' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }

    public function checkedInByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    public function logs(): HasMany
    {
        return $this->hasMany(BookingLog::class)->orderByDesc('created_at');
    }
}
