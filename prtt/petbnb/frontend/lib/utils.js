export function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(price) {
  return new Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD" }).format(price);
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

export const STATUS_CONFIG = {
  pending:   { label: "En attente",  cls: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  confirmed: { label: "Confirmée",   cls: "bg-green-50 text-green-700 border-green-200" },
  cancelled: { label: "Annulée",     cls: "bg-red-50 text-red-700 border-red-200" },
  completed: { label: "Terminée",    cls: "bg-blue-50 text-blue-700 border-blue-200" },
};

export function getAnimalImage(type) {
  const images = {
    "Chien": "https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&q=80&w=400",
    "Chat": "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400",
    "Oiseau": "https://images.unsplash.com/photo-1522926126624-3971141f0947?auto=format&fit=crop&q=80&w=400",
    "Poisson": "https://images.unsplash.com/photo-1524704654690-b56c05c78a00?auto=format&fit=crop&q=80&w=400",
    "Tortue": "https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?auto=format&fit=crop&q=80&w=400",
    "Lapin": "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=400"
  };
  return images[type] || "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=400";
}
