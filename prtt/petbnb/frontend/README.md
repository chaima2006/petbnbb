# Petbnb — Frontend (Next.js)

## Setup

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Structure
```
app/
  page.jsx              # Homepage
  auth/login/page.jsx   # Login
  auth/register/page.jsx # Register
  search/page.jsx       # Search + filtres
  listing/[id]/page.jsx # Détail listing + réservation
  reservations/page.jsx # Historique réservations
  messages/page.jsx     # Chat
  my-animals/page.jsx   # Gestion animaux
  admin/page.jsx        # Dashboard admin
components/
  Navbar.jsx
lib/
  api.js    # Axios instance
  auth.js   # Login/register/logout helpers
  utils.js  # Helpers (cn, formatPrice, etc.)
```

## Variables d'environnement
| Variable | Description | Default |
|---|---|---|
| NEXT_PUBLIC_API_URL | URL du backend Laravel | http://localhost:8000 |
