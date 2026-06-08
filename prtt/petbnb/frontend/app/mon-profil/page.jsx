"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Calendar, PawPrint, Edit2, Plus, MapPin, Clock, Star, ShieldCheck } from "lucide-react";
import Navbar from "../../components/Navbar";
import ProtectedRoute from "../../lib/ProtectedRoute";
import api from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import { STATUS_CONFIG, getAnimalImage } from "../../lib/utils";

function MonProfilContent() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [hostReservations, setHostReservations] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [listings, setListings] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [infoMessage, setInfoMessage] = useState(null);

  const showInfo = (msg, type = "success") => {
    setInfoMessage({ msg, type });
    setTimeout(() => setInfoMessage(null), 4000);
  };

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get("/api/reservations/user"),
      api.get("/api/reservations/host"),
      api.get("/api/animals"),
      api.get(`/api/hosts/${user.id}/listings`),
    ])
      .then(([rv, rh, av, lv]) => {
        setReservations(Array.isArray(rv.data) ? rv.data.slice(0, 5) : []);
        setHostReservations(Array.isArray(rh.data) ? rh.data : []);
        setAnimals(Array.isArray(av.data) ? av.data : []);
        setListings(Array.isArray(lv.data) ? lv.data : []);
      })
      .catch(() => {})
      .finally(() => setDataLoading(false));
  }, [user]);

  const handleConfirmListing = (id) => {
    showInfo("Annonce confirmée et active sur PetBnB ✓", "success");
  };

  const handleCancelListing = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler cette annonce ? Elle sera définitivement supprimée.")) return;
    try {
      await api.delete(`/api/listing/${id}`);
      setListings(prev => prev.filter(l => l.id !== id));
      showInfo("Annonce annulée avec succès ✓", "success");
    } catch (e) {
      showInfo("Erreur lors de l'annulation de l'annonce", "error");
    }
  };

  // Host reservation handlers
  const handleConfirmReservation = async (id) => {
    try {
      await api.patch(`/api/reservations/${id}/status`, { status: 'confirmed' });
      setHostReservations(prev => prev.map(r => r.id === id ? { ...r, status: 'confirmed' } : r));
      showInfo("Réservation confirmée ✓", "success");
    } catch (e) {
      showInfo("Erreur lors de la confirmation de la réservation", "error");
    }
  };

  const handleCancelReservation = async (id) => {
    if (!window.confirm("Annuler cette réservation ?")) return;
    try {
      await api.patch(`/api/reservations/${id}/status`, { status: 'cancelled' });
      setHostReservations(prev => prev.filter(r => r.id !== id));
      showInfo("Réservation annulée ✓", "success");
    } catch (e) {
      showInfo("Erreur lors de l'annulation de la réservation", "error");
    }
  };




  const initials = user?.name
    ?.split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const memberSince = new Date(user?.created_at).getFullYear();

  return (
    <div className="min-h-screen bg-gray-50/30">
      {infoMessage && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-6 py-4 rounded-2xl shadow-2xl text-sm font-bold text-white transition-all animate-in slide-in-from-top ${infoMessage.type === "success" ? "bg-emerald-500" : "bg-red-500"}`}>
          {infoMessage.msg}
        </div>
      )}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">
              Bonjour, {user?.name?.split(" ")[0]} !
            </h1>
            <p className="text-gray-400 font-medium">Bienvenue sur votre tableau de bord personnel.</p>
          </div>
          <Link
            href="/mon-profil/edit"
            className="inline-flex items-center gap-2 bg-gray-900 hover:bg-rose-500 text-white font-bold px-6 py-3 rounded-2xl transition-all duration-300 shadow-xl shadow-gray-200"
          >
            <Edit2 className="w-4 h-4" /> Modifier le profil
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-8 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-br from-rose-500 to-orange-400 opacity-10 group-hover:opacity-20 transition-opacity" />
              <div className="relative pt-4">
                <div className="w-24 h-24 rounded-full bg-white p-1 shadow-xl mx-auto mb-4">
                  <div className="w-full h-full rounded-full bg-rose-50 text-rose-500 flex items-center justify-center font-black text-3xl overflow-hidden border-2 border-white">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </div>
                </div>
                <p className="font-black text-gray-900 text-xl leading-tight mb-1">{user?.name}</p>
                <div className="flex items-center justify-center gap-1.5 text-rose-500 mb-4">
                  <ShieldCheck className="w-4 h-4 fill-rose-500 text-white" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Membre Vérifié</span>
                </div>
                
                <div className="space-y-3 pt-4 border-t border-gray-50 text-left">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Depuis</p>
                      <p className="text-sm font-bold text-gray-600">{memberSince}</p>
                    </div>
                  </div>
                  {user?.address && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest leading-none">Localisation</p>
                        <p className="text-sm font-bold text-gray-600 truncate max-w-[150px]">{user.address}</p>
                      </div>
                    </div>
                  )}
                </div>

                {user?.role === "user" && (
                  <Link
                    href="/host/create"
                    className="mt-8 block w-full py-4 rounded-2xl bg-rose-50 text-rose-500 font-black text-xs uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all duration-300"
                  >
                    Devenir hôte →
                  </Link>
                )}
              </div>
            </div>

            {/* Stats rapides */}
            <div className="grid grid-cols-1 gap-4">
              {[
                { label: "Réservations", value: reservations.length, icon: "📅", color: "bg-blue-50 text-blue-500" },
                { label: "Animaux", value: animals.length, icon: "🐾", color: "bg-emerald-50 text-emerald-500" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="bg-white rounded-[24px] border border-gray-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow"
                >
                  <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center text-xl`}>
                    {s.icon}
                  </div>
                  <div>
                    <p className="text-2xl font-black text-gray-900 leading-none mb-1">{s.value}</p>
                    <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 space-y-8">
            {/* Recent reservations */}
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <h2 className="font-black text-gray-900 text-lg tracking-tight">Réservations Récentes</h2>
                </div>
                <Link
                  href="/reservations"
                  className="text-xs font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest"
                >
                  Tout voir →
                </Link>
              </div>

              <div className="p-4">
                {dataLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-[3px] border-rose-100 border-t-rose-500 rounded-full animate-spin" />
                  </div>
                ) : reservations.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-4 grayscale opacity-50">📅</p>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Aucune réservation</p>
                    <Link
                      href="/search"
                      className="mt-4 inline-block text-xs font-black text-rose-500 hover:underline"
                    >
                      TROUVER UN HÔTE
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {reservations.map((r) => {
                      const status =
                        STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
                      return (
                        <div
                          key={r.id}
                          className="flex items-center gap-4 p-4 rounded-[24px] border border-gray-50 hover:bg-gray-50 transition group"
                        >
                          <div className="w-16 h-16 rounded-[18px] bg-gray-100 overflow-hidden shrink-0">
                            {r.listing?.photos?.[0] ? (
                              <img
                                src={r.listing.photos[0]}
                                alt=""
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl bg-rose-50/50">🏠</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-black text-gray-900 text-sm truncate mb-1">
                              {r.listing?.listing_title}
                            </p>
                            <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(r.date_start).toLocaleDateString("fr-FR")}
                              </span>
                              <span className={`px-2 py-0.5 rounded-md border font-black ${status.cls || 'bg-gray-50 border-gray-100'}`}>
                                {status.label}
                              </span>
                            </div>
                            <p className="font-black text-gray-900 text-base">
                              {r.total_price} MAD
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
{/* Réservations reçues (en tant qu'hôte) */}
{/*
  <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden mb-8">
    <div className="p-8 border-b border-gray-50 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
          <Clock className="w-5 h-5" />
        </div>
        <h2 className="font-black text-gray-900 text-lg tracking-tight">
      key={r.id}
      className="flex items-center gap-4 p-4 rounded-[24px] border border-gray-50 hover:bg-gray-50 transition group"
    >
      <div className="w-16 h-16 rounded-[18px] bg-gray-100 overflow-hidden shrink-0">
        {r.listing?.photos?.[0] ? (
          <img
            src={r.listing.photos[0]}
            alt=""
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl bg-rose-50/50">
            🏠
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-gray-900 text-sm truncate mb-1">
          {r.listing?.listing_title}
        </p>
        <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(r.date_start).toLocaleDateString("fr-FR")}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md border font-black ${status.cls || 'bg-gray-50 border-gray-100'}`}
          >
            {status.label}
          </span>
        </div>
        <p className="font-black text-gray-900 text-base">
          {r.total_price} MAD
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => handleConfirmReservation(r.id)}
          className="py-1 px-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-bold"
        >
          Confirmer
        </button>
        <button
          type="button"
          onClick={() => handleCancelReservation(r.id)}
          className="py-1 px-2 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-bold"
        >
          Annuler
        </button>
      </div>
    </div>
  );
})}
            const status = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
            return (
              <div
                key={r.id}
                className="flex items-center gap-4 p-4 rounded-[24px] border border-gray-50 hover:bg-gray-50 transition group"
              >
                <div className="w-16 h-16 rounded-[18px] bg-gray-100 overflow-hidden shrink-0">
                  {r.listing?.photos?.[0] ? (
                    <img
                      src={r.listing.photos[0]}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl bg-rose-50/50">
                      🏠
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-900 text-sm truncate mb-1">
                    {r.listing?.listing_title}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(r.date_start).toLocaleDateString("fr-FR")}
                    </span>
                    <span className={`px-2 py-0.5 rounded-md border font-black ${status.cls || 'bg-gray-50 border-gray-100'}`}>{status.label}</span>
                  </div>
                  <p className="font-black text-gray-900 text-base">
                    {r.total_price} MAD
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmReservation(r.id)}
                    className="py-1 px-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-bold"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelReservation(r.id)}
                    className="py-1 px-2 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-bold"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  </div>
)}

        <div className="text-center py-12">
          <p className="text-4xl mb-4 grayscale opacity-50">📩</p>
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            Aucune réservation reçue
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hostReservations.map((r) => {
            const status = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
            return (
              <div
                key={r.id}
                className="flex items-center gap-4 p-4 rounded-[24px] border border-gray-50 hover:bg-gray-50 transition group"
              >
                <div className="w-16 h-16 rounded-[18px] bg-gray-100 overflow-hidden shrink-0">
                  {r.listing?.photos?.[0] ? (
                    <img
                      src={r.listing.photos[0]}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl bg-rose-50/50">
                      🏠
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-gray-900 text-sm truncate mb-1">
                    {r.listing?.listing_title}
                  </p>
                  <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(r.date_start).toLocaleDateString("fr-FR")}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md border font-black ${status.cls || 'bg-gray-50 border-gray-100'}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <p className="font-black text-gray-900 text-base">
                    {r.total_price} MAD
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleConfirmReservation(r.id)}
                    className="py-1 px-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded text-xs font-bold"
                  >
                    Confirmer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCancelReservation(r.id)}
                    className="py-1 px-2 bg-red-500 hover:bg-red-600 text-white rounded text-xs font-bold"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            );
          })
        </div>
    
    </div>
    )}


            {/* Mes Annonces */}
            {(user?.role === "host" || listings.length > 0) && (
              <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden mb-8">
                <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                      <PawPrint className="w-5 h-5" />
                    </div>
                    <h2 className="font-black text-gray-900 text-lg tracking-tight">Mes Annonces</h2>
                  </div>
                  <Link
                    href="/host/create"
                    className="flex items-center gap-1 text-xs font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest"
                  >
                    <Plus className="w-4 h-4" /> Publier
                  </Link>
                </div>

                <div className="p-8">
                  {listings.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-4xl mb-4 grayscale opacity-50">🏠</p>
                      <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Aucune annonce publiée</p>
                      <Link
                        href="/host/create"
                        className="mt-4 inline-block text-xs font-black text-rose-500 hover:underline"
                      >
                        PUBLIER UNE ANNONCE
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {listings.map((l) => {
                        const photos = l.photos || [];
                        const petTypes = Array.isArray(l.pet_type) 
                          ? l.pet_type 
                          : (typeof l.pet_type === 'string' ? JSON.parse(l.pet_type || "[]") : []);
                        return (
                          <div
                            key={l.id}
                            className="bg-white rounded-[24px] border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                          >
                            <div className="p-5 flex gap-4">
                              <div className="w-20 h-20 rounded-2xl bg-gray-50 overflow-hidden shrink-0">
                                {photos[0] ? (
                                  <img
                                    src={photos[0]}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-3xl bg-rose-50/50">🏠</div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-black text-gray-900 text-sm truncate mb-1">
                                  {l.listing_title}
                                </h3>
                                <p className="text-xs font-bold text-rose-500 mb-2">{l.price} MAD / nuit</p>
                                <div className="flex flex-wrap gap-1">
                                  {petTypes.slice(0, 2).map((type) => (
                                    <span
                                      key={type}
                                      className="px-2 py-0.5 bg-gray-50 text-[9px] font-black text-gray-400 uppercase tracking-wider rounded"
                                    >
                                      {type}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="bg-gray-50/50 px-5 py-3 border-t border-gray-50 flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleCancelListing(l.id)}
                                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold shadow-md shadow-red-100 transition-colors"
                              >
                                Supprimer
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* My animals */}
            <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-500">
                    <PawPrint className="w-5 h-5" />
                  </div>
                  <h2 className="font-black text-gray-900 text-lg tracking-tight">Mes Animaux</h2>
                </div>
                <Link
                  href="/my-animals"
                  className="flex items-center gap-1 text-xs font-black text-rose-500 hover:text-rose-600 uppercase tracking-widest"
                >
                  <Plus className="w-4 h-4" /> Ajouter
                </Link>
              </div>

              <div className="p-8">
                {animals.length === 0 ? (
                  <div className="text-center py-4">
                    <p className="text-4xl mb-4 grayscale opacity-50">🐾</p>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Aucun animal</p>
                  </div>
                ) : (
                  <div className="flex gap-6 overflow-x-auto pb-2 custom-scrollbar">
                    {animals.map((a) => (
                      <Link
                        key={a.id}
                        href={`/animals/${a.id}`}
                        className="flex flex-col items-center gap-3 hover:opacity-80 transition group shrink-0"
                      >
                        <div className="w-20 h-20 rounded-[28px] bg-gray-50 flex items-center justify-center border-2 border-transparent group-hover:border-rose-200 transition-all group-hover:scale-105 overflow-hidden">
                          <img 
                            src={a.photo || getAnimalImage(a.type)} 
                            alt={a.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-xs font-black text-gray-900 uppercase tracking-widest">{a.name}</p>
                      </Link>
                    ))}
                    <Link href="/my-animals" className="flex flex-col items-center gap-3 group shrink-0">
                      <div className="w-20 h-20 rounded-[28px] bg-gray-50 flex items-center justify-center text-3xl text-gray-300 border-2 border-dashed border-gray-100 group-hover:border-rose-300 group-hover:text-rose-500 transition-all">
                        +
                      </div>
                      <p className="text-xs font-black text-gray-300 uppercase tracking-widest group-hover:text-rose-500">Nouveau</p>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MonProfilPage() {
  return (
    <ProtectedRoute>
      <MonProfilContent />
    </ProtectedRoute>
  );
}
