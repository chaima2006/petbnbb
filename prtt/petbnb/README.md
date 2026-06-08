# 🐾 Petbnb — Template Full-Stack Complet

## Stack
- **Frontend**: Next.js 14 (App Router) + Tailwind CSS + Axios
- **Backend**: Laravel 12 + Sanctum + MySQL

---

## 🚀 Installation

### 1. Backend Laravel
```bash
# Dans votre projet Laravel existant, copier:
# - app/Http/Controllers/* → app/Http/Controllers/
# - app/Http/Middleware/RoleMiddleware.php → app/Http/Middleware/
# - app/Models/* → app/Models/
# - database/migrations/* → database/migrations/
# - routes/api.php → routes/
# - config/cors.php → config/
# - bootstrap/app.php → bootstrap/ (si Laravel 11+)

composer install
cp .env.example .env
php artisan key:generate
# Créer DB "petbnb" dans phpMyAdmin
php artisan migrate
php artisan serve
# → http://localhost:8000
```

### 2. Frontend Next.js
```bash
cd frontend
npm install
cp .env.local .env.local   # puis éditer les variables
npm run dev
# → http://localhost:3000
```

### 3. Cloudinary (pour upload photos)
1. Créer compte sur cloudinary.com (gratuit)
2. Settings → Upload → Add upload preset → Mode: **Unsigned**
3. Copier Cloud Name + Preset Name dans `.env.local`

---

## 📁 Structure Frontend

```
frontend/
├── app/
│   ├── page.jsx                    # Homepage — listings + filtres catégories
│   ├── search/page.jsx             # Recherche avancée + filtres
│   ├── listing/[id]/page.jsx       # Détail listing + booking card
│   ├── host/[id]/page.jsx          # Profil hôte + avis + contact
│   ├── host/create/page.jsx        # Publier une annonce (5 étapes)
│   ├── auth/login/page.jsx         # Connexion
│   ├── auth/register/page.jsx      # Inscription
│   ├── reservations/page.jsx       # Historique réservations (user + host)
│   ├── messages/page.jsx           # Chat entre utilisateurs
│   ├── my-animals/page.jsx         # Gestion animaux
│   ├── mon-profil/page.jsx         # Dashboard utilisateur
│   └── admin/page.jsx              # Dashboard admin
├── components/
│   ├── Navbar.jsx                  # Navigation avec menu utilisateur
│   ├── Map.jsx                     # Carte Leaflet (import dynamique)
│   └── PhotoUpload.jsx             # Upload photos avec react-dropzone
├── lib/
│   ├── api.js                      # Instance Axios configurée
│   ├── auth.js                     # login / register / logout / getUser
│   ├── cloudinary.js               # Upload vers Cloudinary
│   └── utils.js                    # cn(), formatPrice(), STATUS_CONFIG
└── middleware.js                   # Protection des routes Next.js
```

## 📁 Structure Backend (fichiers à copier)

```
backend/
├── app/Http/Controllers/
│   ├── ListingController.php       # CRUD listings
│   ├── AnimalController.php        # CRUD animaux
│   ├── ReservationController.php   # Réservations + statuts
│   ├── MessageController.php       # Chat
│   ├── ReviewController.php        # Avis
│   ├── SearchController.php        # Recherche avec filtres
│   ├── HostController.php          # Profil hôte public
│   ├── AdminController.php         # Stats + gestion admin
│   └── Auth/RegisteredUserController.php
├── app/Http/Middleware/
│   └── RoleMiddleware.php          # Middleware rôles (user/host/admin)
├── app/Models/
│   ├── User.php                    # Avec roles + relations
│   ├── Listing.php
│   ├── Animal.php
│   ├── Reservation.php
│   ├── Message.php
│   └── Review.php
├── database/migrations/            # 5 migrations
├── routes/api.php                  # Toutes les routes avec middleware rôles
├── config/cors.php                 # CORS pour localhost:3000
└── bootstrap/app.php               # Enregistrement RoleMiddleware
```

---

## 🔐 Rôles

| Rôle | Accès |
|------|-------|
| `user` | Réserver, gérer animaux, messages, mon profil |
| `host` | Tout user + créer/gérer annonces, confirmer réservations |
| `admin` | Tout + dashboard admin, gérer users/listings |

Pour changer le rôle d'un user:
```sql
UPDATE users SET role = 'host' WHERE email = 'ton@email.com';
```
Ou via l'interface Admin → Utilisateurs.

---

## 📦 Packages installés

### Frontend
| Package | Usage |
|---------|-------|
| `next` | Framework React |
| `tailwindcss` | CSS utilitaire |
| `axios` | Requêtes HTTP |
| `lucide-react` | Icônes |
| `date-fns` | Manipulation dates |
| `leaflet` + `react-leaflet` | Carte interactive |
| `react-dropzone` | Upload photos drag & drop |
| `@tanstack/react-query` | Data fetching + cache |
| `clsx` | Utilitaire classes CSS |

### Commande install complète:
```bash
npm install next react react-dom axios date-fns lucide-react clsx leaflet react-leaflet react-dropzone @tanstack/react-query @tanstack/react-query-devtools prop-types
npm install -D tailwindcss postcss autoprefixer @types/leaflet eslint eslint-config-next
```

---

## 🗺️ API Routes

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/api/listing-index` | — | Tous les listings |
| GET | `/api/listing/{id}` | — | Détail listing |
| GET | `/api/search` | — | Recherche avec filtres |
| GET | `/api/hosts/{id}` | — | Profil hôte public |
| GET | `/api/hosts/{id}/listings` | — | Listings d'un hôte |
| GET | `/api/hosts/{id}/reviews` | — | Avis sur un hôte |
| POST | `/api/register` | — | Inscription |
| POST | `/api/login` | — | Connexion |
| GET | `/api/user` | ✅ | User connecté |
| POST | `/api/listing` | ✅ | Créer annonce |
| GET | `/api/animals` | ✅ | Mes animaux |
| POST | `/api/animals` | ✅ | Créer animal |
| POST | `/api/reservations` | ✅ | Créer réservation |
| GET | `/api/reservations/user` | ✅ | Historique client |
| GET | `/api/reservations/host` | ✅ | Historique hôte |
| GET | `/api/messages` | ✅ | Conversations |
| POST | `/api/messages` | ✅ | Envoyer message |
| GET | `/api/admin/stats` | 🔴 admin | Statistiques |
| GET | `/api/admin/users` | 🔴 admin | Gestion users |
