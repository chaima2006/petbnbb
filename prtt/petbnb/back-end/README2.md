# Petbnb — Backend (Laravel)

## Setup

```bash
composer install
cp .env.example .env
php artisan key:generate

# Créer DB "petbnb" dans phpMyAdmin, puis:
php artisan migrate

php artisan serve
# → http://localhost:8000
```

## Models
- `User` — roles: user, host, admin
- `Listing` — annonces hôtes
- `Animal` — animaux des utilisateurs
- `Reservation` — réservations
- `Message` — messages entre users
- `Review` — avis sur les listings

## API Routes
| Method | Route | Description |
|---|---|---|
| GET | /api/listing-index | Tous les listings |
| GET | /api/listing/{id} | Détail listing |
| GET | /api/search | Recherche avec filtres |
| POST | /api/register | Inscription |
| POST | /api/login | Connexion |
| POST | /api/logout | Déconnexion |
| GET | /api/user | User connecté |
| GET | /api/animals | Mes animaux |
| POST | /api/animals | Créer animal |
| POST | /api/reservations | Créer réservation |
| GET | /api/reservations/user | Historique client |
| GET | /api/reservations/host | Historique hôte |
| GET | /api/messages | Conversations |
| GET | /api/messages/{userId} | Chat avec user |
| POST | /api/messages | Envoyer message |
| GET | /api/admin/stats | Stats admin |
| GET | /api/admin/users | Users admin |
