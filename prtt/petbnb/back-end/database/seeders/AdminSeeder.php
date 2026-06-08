<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create or update the admin account
        User::updateOrCreate(
            ['email' => 'admin@petbnb.com'],
            [
                'name'     => 'Admin Petbnb',
                'password' => Hash::make('Admin@1234'),
                'role'     => 'admin',
            ]
        );

        $this->command->info('✅ Compte admin créé :');
        $this->command->info('   Email    : admin@petbnb.com');
        $this->command->info('   Password : Admin@1234');
    }
}
