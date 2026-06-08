<?php

namespace Database\Seeders;

use App\Models\Listing;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $hosts = collect([
            ['name' => 'Claire Host', 'email' => 'claire.host@example.com', 'address' => 'Casablanca'],
            ['name' => 'Lucas Canin', 'email' => 'lucas.canin@example.com', 'address' => 'Marrakech'],
            ['name' => 'Emma Chat', 'email' => 'emma.chat@example.com', 'address' => 'Rabat'],
            ['name' => 'Nora Oiseau', 'email' => 'nora.oiseau@example.com', 'address' => 'Fès'],
            ['name' => 'Victor Poisson', 'email' => 'victor.poisson@example.com', 'address' => 'Agadir'],
            ['name' => 'Léa Tortue', 'email' => 'lea.tortue@example.com', 'address' => 'Tangier'],
            ['name' => 'Paul Lapin', 'email' => 'paul.lapin@example.com', 'address' => 'Ouarzazate'],
        ])->map(fn($host) => User::factory()->create(array_merge($host, ['password' => bcrypt('password'), 'role' => 'host'])));

        $listings = [
            [
                'listing_title' => 'Villa canine avec jardin clos',
                'description' => 'Spacieux jardin clôturé, promenades quotidiennes et pension 100% chien-friendly.',
                'pet_type' => ['chien'],
                'localisation' => 'Casablanca',
                'lat' => 33.5731,
                'lng' => -7.5898,
                'space_type' => 'Maison',
                'services' => ['Hébergement', 'Promenade', 'Garderie jour'],
                'photos' => ['https://images.unsplash.com/photo-1517849845537-4d257902454a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 550,
                'availibility_date' => now()->addWeek()->toDateString(),
            ],
            [
                'listing_title' => 'Appartement cosy pour chats',
                'description' => 'Espace calme, arbres à chat et attention particulière aux félins exigeants.',
                'pet_type' => ['chat'],
                'localisation' => 'Rabat',
                'lat' => 34.0209,
                'lng' => -6.8417,
                'space_type' => 'Appartement',
                'services' => ['Hébergement', 'Visite chat', 'Garderie nuit'],
                'photos' => ['https://images.unsplash.com/photo-1518791841217-8f162f1e1131?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 450,
                'availibility_date' => now()->addDays(10)->toDateString(),
            ],
            [
                'listing_title' => 'Nid douillet pour oiseaux',
                'description' => 'Volière sécurisée et soins personnalisés pour perruches, canaris et petits oiseaux.',
                'pet_type' => ['oiseau'],
                'localisation' => 'Fès',
                'lat' => 34.0181,
                'lng' => -5.0078,
                'space_type' => 'Studio',
                'services' => ['Hébergement', 'Visite chat'],
                'photos' => ['https://images.unsplash.com/photo-1517832207067-4db24a2ae47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 350,
                'availibility_date' => now()->addDays(5)->toDateString(),
            ],
            [
                'listing_title' => 'Aquarium sécurisé pour poissons',
                'description' => 'Grand aquarium entretenu, eau filtrée et alimentation sur mesure.',
                'pet_type' => ['poisson'],
                'localisation' => 'Agadir',
                'lat' => 30.4278,
                'lng' => -9.5981,
                'space_type' => 'Appartement',
                'services' => ['Hébergement', 'Garderie jour'],
                'photos' => ['https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 300,
                'availibility_date' => now()->addDays(14)->toDateString(),
            ],
            [
                'listing_title' => 'Maison tranquille pour tortues',
                'description' => 'Espace extérieur sécurisé, lampes chauffantes et suivi santé pour tortues.',
                'pet_type' => ['tortue'],
                'localisation' => 'Tangier',
                'lat' => 35.7595,
                'lng' => -5.8339,
                'space_type' => 'Maison',
                'services' => ['Hébergement', 'Visite chat'],
                'photos' => ['https://images.unsplash.com/photo-1483721310020-03333e577078?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 400,
                'availibility_date' => now()->addDays(12)->toDateString(),
            ],
            [
                'listing_title' => 'Refuge doux pour lapins',
                'description' => 'Clapier spacieux et enclos sécurisé pour lapins actifs et câlins.',
                'pet_type' => ['lapin'],
                'localisation' => 'Ouarzazate',
                'lat' => 30.9070,
                'lng' => -6.8930,
                'space_type' => 'Maison',
                'services' => ['Hébergement', 'Promenade', 'Garderie nuit'],
                'photos' => ['https://images.unsplash.com/photo-1525253086316-d0c936c814f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'],
                'price' => 380,
                'availibility_date' => now()->addDays(7)->toDateString(),
            ],
        ];

        foreach ($listings as $index => $listingData) {
            Listing::create(array_merge($listingData, ['user_id' => $hosts[$index]->id]));
        }
    }
}
