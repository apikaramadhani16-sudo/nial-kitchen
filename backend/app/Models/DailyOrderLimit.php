<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyOrderLimit extends Model
{
    use HasFactory;

    protected $fillable = [
        'date',
        'max_capacity',
        'current_orders',
        'is_closed',
        'notes',
    ];

    protected $casts = [
        'date' => 'date:Y-m-d',
        'max_capacity' => 'integer',
        'current_orders' => 'integer',
        'is_closed' => 'boolean',
    ];
}
