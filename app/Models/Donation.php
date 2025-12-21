<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Donation extends Model
{
    protected $fillable = [
        'creator_id',
        'billing_id',
        'pix_qr_code_id',
        'pix_br_code',
        'pix_br_code_base64',
        'customer_id',
        'amount',
        'status',
        'donor_name',
        'donor_email',
        'donor_phone',
        'donor_cpf',
        'message',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function getFormattedAmountAttribute(): string
    {
        return 'R$ ' . number_format($this->amount / 100, 2, ',', '.');
    }
}
