<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Animal extends Model
{
    protected $fillable = [
        'user_id', 'name', 'type', 'age', 'sex', 'description',
        'vaccination_status', 'medical_notes',
        'food_type', 'meals_per_day', 'night_habits',
        'social', 'preferred_hours', 'behavior_notes', 'photo', 'photos',
    ];

    protected $casts = [
        'photos' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }
}
