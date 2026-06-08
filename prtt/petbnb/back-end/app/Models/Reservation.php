<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Reservation extends Model
{
    protected $fillable = [
        'user_id', 'listing_id', 'host_id', 'animal_id',
        'date_start', 'date_end', 'nights',
        'total_price', 'num_pets', 'status', 'notes',
    ];

    protected $casts = [
        'date_start' => 'date',
        'date_end'   => 'date',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function host()
    {
        return $this->belongsTo(User::class, 'host_id');
    }

    public function listing()
    {
        return $this->belongsTo(Listing::class);
    }

    public function animal()
    {
        return $this->belongsTo(Animal::class);
    }

    public function review()
    {
        return $this->hasOne(Review::class);
    }

    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
