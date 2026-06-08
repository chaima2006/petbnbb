<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Listing extends Model
{
    protected $fillable = [
        'user_id',
        'listing_title',
        'description',
        'pet_type',
        'localisation',
        'lat',
        'lng',
        'space_type',
        'services',
        'photos',
        'price',
        'available_from',
        'available_until',
    ];

    protected $casts = [
        'pet_type'        => 'array',
        'services'        => 'array',
        'photos'          => 'array',
        'lat'             => 'float',
        'lng'             => 'float',
        'available_from'  => 'date',
        'available_until' => 'date',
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
