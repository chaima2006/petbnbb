"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../lib/api";
import ListingCard from "../components/ListingCard";

const PET_CATEGORIES = [
  { key: "chien", label: "Chiens", emoji: "🐕" },
  { key: "chat", label: "Chats", emoji: "🐈" },
  { key: "oiseau", label: "Oiseaux", emoji: "🐦" },
  { key: "poisson", label: "Poissons", emoji: "🐟" },
  { key: "tortue", label: "Tortues", emoji: "🐢" },
  { key: "lapin", label: "Lapins", emoji: "🐇" },
];

export default function HomePage() {
  const [listings, setListings] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    api.get("/api/listing-index")
      .then(r => {

        setListings(Array.isArray(r.data) ? r.data : []);
      })
      .catch((e) => {

        setListings([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {

    if (!selectedType) return listings;
    return listings.filter(l => {
      const types = Array.isArray(l.pet_type) ? l.pet_type : JSON.parse(l.pet_type || "[]");
      return types.includes(selectedType);
    });
  }, [listings, selectedType]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative h-[480px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-rose-400 to-orange-300" />
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-black mb-4 leading-tight">
            La famille idéale<br />pour votre animal
          </h1>
          <p className="text-xl text-white/80 mb-8">Trouvez un hôte passionné près de chez vous</p>
          <Link
            href="/search"
            className="inline-flex items-center gap-3 bg-white text-rose-500 font-bold px-8 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-200 text-lg"
          >
            <Search className="w-5 h-5" />
            Trouver un hôte
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
          <button
            type="button"
            onClick={() => setSelectedType(null)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition border ${!selectedType ? "bg-gray-900 text-white border-gray-900" : "border-gray-200 text-gray-600 hover:border-gray-400"}`}
          >
            Tous
          </button>
          {PET_CATEGORIES.map(c => (
            <button
              key={c.key}
              type="button"
              onClick={() => setSelectedType(selectedType === c.key ? null : c.key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition border ${selectedType === c.key ? "bg-gray-900 text-white border-gray-900" : "border-gray-200 text-gray-600 hover:border-gray-400"}`}
            >
              <span>{c.emoji}</span>{c.label}
            </button>
          ))}
        </div>
      </section>

      {/* Listings */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {selectedType ? `Hôtes pour ${PET_CATEGORIES.find(c => c.key === selectedType)?.label}` : "Coups de cœur voyageurs"}
        </h2>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-5xl mb-3">🐾</p>
            <p className="text-lg font-medium">Aucun hébergement trouvé</p>
            <p className="text-sm mt-1">Essayez une autre catégorie</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((listing) => (
              <ListingCard listing={listing} key={listing.id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
