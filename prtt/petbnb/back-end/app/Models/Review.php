<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = [
        'user_id', 'listing_id', 'animal_id', 'reservation_id', 'rating', 'comment',
    ];

    protected $casts = [
        'rating' => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function listing()
    {
        return $this->belongsTo(Listing::class);
    }

    public function reservation()
    {
        return $this->belongsTo(Reservation::class);
    }

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }
}
