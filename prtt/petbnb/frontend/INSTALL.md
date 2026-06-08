# Installation complète

## 1. Installer les dépendances de base
```bash
npm install
```

## 2. Installer les packages supplémentaires
```bash
npm install leaflet react-leaflet @tanstack/react-query react-dropzone date-fns axios clsx lucide-react
npm install -D @types/leaflet
```

## 3. Commande unique (tout en une fois)
```bash
npm install && npm install leaflet react-leaflet @tanstack/react-query react-dropzone date-fns axios clsx lucide-react && npm install -D @types/leaflet
```

## 4. Variables d'environnement
Créer `.env.local` à la racine du frontend:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=ton_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=petbnb_upload
```

## 5. Cloudinary setup
1. Créer compte sur cloudinary.com
2. Dashboard → Settings → Upload → Add upload preset
3. Preset name: `petbnb_upload`, Mode: `Unsigned`
4. Copier ton Cloud Name dans .env.local

## 6. Lancer
```bash
# Terminal 1 — Backend Laravel
php artisan serve

# Terminal 2 — Frontend Next.js  
npm run dev
```
