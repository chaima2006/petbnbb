"use client";

import { useState, useEffect } from "react";

import {
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";

import api from "../../../lib/api";
import ProtectedRoute from "../../../lib/ProtectedRoute";
import Link from "next/link";

const STATUS_CONFIG = {
  pending: {
    label: "En attente",
    color: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },

  confirmed: {
    label: "Confirmée",
    color: "bg-green-50 text-green-700 border-green-200",
  },

  cancelled: {
    label: "Annulée",
    color: "bg-red-50 text-red-700 border-red-200",
  },

  completed: {
    label: "Terminée",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

function HostReservationsContent() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReservations();
  }, []);

  const confirmReservation = async (id) => {
    try {
      await api.put(
        `/api/reservations/${id}/confirm`
      );

      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id
            ? {
              ...reservation,
              status: "confirmed",
            }
            : reservation
        )
      );
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReservations = async () => {
    try {
      const response = await api.get(
        "/api/reservations/host"
      );

      setReservations(response.data);
    } catch (error) {
      console.error(error);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(
        `/api/reservations/${id}/status`,
        { status }
      );

      setReservations((prev) =>
        prev.map((reservation) =>
          reservation.id === id
            ? { ...reservation, status }
            : reservation
        )
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50/50">
      {/* Navbar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      {/* Content */}
      <main className="flex-1 max-w-3xl mx-auto py-12 px-4 w-full">
        <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">
          Réservations Hôte
        </h1>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-[3px] border-rose-100 border-t-rose-500 rounded-full animate-spin" />
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
              📅
            </div>

            <p className="text-lg font-bold text-gray-900">
              Aucune réservation
            </p>

            <p className="text-sm text-gray-400 mt-1">
              Les réservations reçues apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {reservations.map((res) => {
              const status =
                STATUS_CONFIG[res.status] ||
                STATUS_CONFIG.pending;

              const hasPhoto =
                Array.isArray(res.listing?.photos) &&
                res.listing.photos.length > 0;

              return (
                <div
                  key={res.id}
                  className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row gap-6 p-6">
                    {/* Image */}
                    <div className="w-full sm:w-32 h-32 rounded-2xl overflow-hidden bg-gray-50 shrink-0">
                      {hasPhoto ? (
                        <img
                          src={res.listing.photos[0]}
                          alt={
                            res.listing?.listing_title ||
                            "Listing"
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl bg-rose-50/30 text-rose-300">
                          🏠
                        </div>
                      )}
                    </div>

                    {/* Infos */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-bold text-gray-900 text-lg truncate leading-tight">
                          {res.listing?.listing_title}
                        </h3>

                        <span
                          className={`shrink-0 text-[10px] uppercase tracking-widest font-black px-3 py-1.5 rounded-full border ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-gray-400 flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-rose-400" />
                          {res.listing?.localisation}
                        </p>

                        <p className="text-xs font-semibold text-gray-400 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-rose-400" />

                          {new Date(
                            res.date_start
                          ).toLocaleDateString("fr-FR")}

                          {" — "}

                          {new Date(
                            res.date_end
                          ).toLocaleDateString("fr-FR")}
                        </p>
                      </div>

                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="text-xl font-black text-gray-900">
                          {res.total_price} MAD
                        </span>

                        <span className="text-[10px] font-bold text-gray-400 uppercase">
                          total
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pet Owner & Pet Info */}
                  <div className="px-6 pb-2">
                    <div className="bg-gray-50 rounded-2xl p-4 flex flex-col md:flex-row gap-4 border border-gray-100">
                      {/* Owner Info */}
                      <div className="flex-1">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Propriétaire</h4>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold overflow-hidden shrink-0">
                            {res.user?.avatar ? (
                              <img src={res.user.avatar} alt={res.user?.name} className="w-full h-full object-cover" />
                            ) : (
                              res.user?.name?.[0]?.toUpperCase() || "?"
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">{res.user?.name || "Utilisateur inconnu"}</p>
                            {(res.user?.phone || res.user?.email) && (
                              <p className="text-xs text-gray-500 truncate mt-0.5">{res.user?.phone || res.user?.email}</p>
                            )}
                            <Link href={`/user/${res.user?.id}`} className="inline-block mt-2 text-xs font-bold bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-rose-500 transition-colors shadow-sm">
                              Voir le profil
                            </Link>
                          </div>
                        </div>
                      </div>

                      {/* Pet Info */}
                      {res.animal && (
                        <div className="flex-1 border-t md:border-t-0 md:border-l border-gray-200 pt-4 md:pt-0 md:pl-4">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Animal</h4>
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500 text-lg overflow-hidden shrink-0">
                              {res.animal?.photo ? (
                                <img src={res.animal.photo} alt={res.animal?.name} className="w-full h-full object-cover" />
                              ) : "🐾"}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-gray-900 truncate">
                                {res.animal?.name} <span className="text-gray-400 font-medium">({res.animal?.type})</span>
                              </p>
                              <p className="text-xs text-gray-500 mb-3">
                                {[res.animal?.age ? `${res.animal.age} ans` : "", res.animal?.sex, res.animal?.vaccination_status].filter(Boolean).join(" • ")}
                              </p>

                              <div className="space-y-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                {res.animal?.medical_notes && (
                                  <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded-md font-medium border border-red-100 col-span-full">
                                    <span className="font-bold">Santé:</span> {res.animal.medical_notes}
                                  </p>
                                )}
                                {res.animal?.behavior_notes && (
                                  <p className="text-xs text-orange-600 bg-orange-50 px-2 py-1.5 rounded-md font-medium border border-orange-100 col-span-full">
                                    <span className="font-bold">Comportement:</span> {res.animal.behavior_notes}
                                  </p>
                                )}
                                {res.animal?.food_type && (
                                  <p className="text-xs text-gray-600 bg-white px-2 py-1.5 rounded-md border border-gray-100 flex flex-col">
                                    <span className="font-bold text-[10px] text-gray-400 uppercase">Nourriture</span> {res.animal.food_type}
                                  </p>
                                )}
                                {res.animal?.meals_per_day && (
                                  <p className="text-xs text-gray-600 bg-white px-2 py-1.5 rounded-md border border-gray-100 flex flex-col">
                                    <span className="font-bold text-[10px] text-gray-400 uppercase">Repas/jour</span> {res.animal.meals_per_day}
                                  </p>
                                )}
                                {res.animal?.night_habits && (
                                  <p className="text-xs text-gray-600 bg-white px-2 py-1.5 rounded-md border border-gray-100 flex flex-col">
                                    <span className="font-bold text-[10px] text-gray-400 uppercase">Nuit</span> {res.animal.night_habits}
                                  </p>
                                )}
                                {res.animal?.social && (
                                  <p className="text-xs text-gray-600 bg-white px-2 py-1.5 rounded-md border border-gray-100 flex flex-col">
                                    <span className="font-bold text-[10px] text-gray-400 uppercase">Sociable</span> {res.animal.social}
                                  </p>
                                )}
                                {res.animal?.preferred_hours && (
                                  <p className="text-xs text-gray-600 bg-white px-2 py-1.5 rounded-md border border-gray-100 flex flex-col col-span-full">
                                    <span className="font-bold text-[10px] text-gray-400 uppercase">Heures préférées</span> {res.animal.preferred_hours}
                                  </p>
                                )}
                              </div>
                              <Link href={`/animals/${res.animal?.id}`} className="inline-block mt-3 text-xs font-bold bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors shadow-sm">
                                Voir le profil complet de l'animal
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {res.status === "pending" && (
                    <div className="flex gap-3 px-6 pb-6 pt-2 border-t border-gray-50 mt-2">
                      <button
                        type="button"
                        onClick={() =>
                          confirmReservation(res.id)
                        }
                        className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white rounded-xl py-3 text-sm font-bold transition"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Confirmer
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          updateStatus(
                            res.id,
                            "cancelled"
                          )
                        }
                        className="flex-1 flex items-center justify-center gap-2 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl py-3 text-sm font-bold transition"
                      >
                        <XCircle className="w-4 h-4" />
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

export default function HostReservationsPage() {
  return (
    <ProtectedRoute>
      <HostReservationsContent />
    </ProtectedRoute>
  );
}