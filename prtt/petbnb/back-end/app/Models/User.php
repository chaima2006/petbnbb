<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 'email', 'password',
        'address', 'role', 'phone', 'avatar', 'bio',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    public function isAdmin(): bool { return $this->role === 'admin'; }
    public function isHost(): bool  { return $this->role === 'host'; }
    public function isUser(): bool  { return $this->role === 'user'; }

    public function animals()       { return $this->hasMany(Animal::class); }
    public function listings()      { return $this->hasMany(Listing::class); }
    public function reservations()  { return $this->hasMany(Reservation::class); }
    public function hostReservations() { return $this->hasMany(Reservation::class, 'host_id'); }
    public function sentMessages()  { return $this->hasMany(Message::class, 'sender_id'); }
    public function receivedMessages() { return $this->hasMany(Message::class, 'receiver_id'); }
    public function reviews()       { return $this->hasMany(Review::class); }
}
