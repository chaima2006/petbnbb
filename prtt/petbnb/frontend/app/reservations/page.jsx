"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Star,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import api from "../../lib/api";
import ProtectedRoute from "../../lib/ProtectedRoute";
import { useAuth } from "../../lib/AuthContext";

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

function ReservationsContent() {
  const { user } = useAuth();

  const [tab, setTab] = useState("user");
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    fetchReservations();
  }, [tab]);

  const fetchReservations = async () => {
    try {
      setLoading(true);

      const endpoint =
        tab === "user"
          ? "/api/reservations/user"
          : "/api/reservations/host";

      const response = await api.get(endpoint);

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
      await api.patch(`/api/reservations/${id}/status`, {
        status,
      });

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
    <div className="min-h-screen bg-gray-50/50">
      {/* Navbar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto py-12 px-4">
        <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">
          Mes Réservations
        </h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100/80 rounded-2xl p-1.5 mb-8 w-fit shadow-inner">
          {/* Client */}
          <button
            type="button"
            onClick={() => setTab("user")}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
              tab === "user"
                ? "bg-white shadow-sm text-rose-500"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            En tant que client
          </button>

          {/* Host */}
          {(user?.role === "host" || user?.is_host) && (
            <button
              type="button"
              onClick={() => setTab("host")}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                tab === "host"
                  ? "bg-white shadow-sm text-rose-500"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              En tant qu&apos;hôte
            </button>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-[3px] border-rose-100 border-t-rose-500 rounded-full animate-spin" />
          </div>
        ) : reservations.length === 0 ? (
          /* Empty state */
          <div className="text-center py-24 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
              📅
            </div>

            <p className="text-lg font-bold text-gray-900">
              Aucune réservation
            </p>

            <p className="text-sm text-gray-400 mt-1">
              Vos futures réservations apparaîtront ici.
            </p>
          </div>
        ) : (
          /* Reservations */
          <div className="space-y-6">
            {reservations.map((res) => {
              const status =
                STATUS_CONFIG[res.status] || STATUS_CONFIG.pending;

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
                          alt={res.listing?.listing_title || "Listing"}
                          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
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
                          {res.listing?.listing_title || "Annonce"}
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

                          {res.listing?.localisation ||
                            "Localisation inconnue"}
                        </p>

                        <p className="text-xs font-semibold text-gray-400 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-rose-400" />

                          {res.date_start
                            ? new Date(
                                res.date_start
                              ).toLocaleDateString("fr-FR")
                            : "Date inconnue"}

                          {" — "}

                          {res.date_end
                            ? new Date(
                                res.date_end
                              ).toLocaleDateString("fr-FR")
                            : "Date inconnue"}

                          <span className="text-gray-300 ml-1">
                            ({res.nights || 0} nuit
                            {res.nights > 1 ? "s" : ""})
                          </span>
                        </p>
                      </div>

                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="text-xl font-black text-gray-900">
                          {res.total_price || 0} MAD
                        </span>

                        <span className="text-[10px] font-bold text-gray-400 uppercase">
                          total
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* HOST ACTIONS */}
                  {tab === "host" &&
                    res.status === "pending" && (
                      <div className="flex gap-3 px-6 pb-6 pt-2 border-t border-gray-50 mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(
                              res.id,
                              "confirmed"
                            )
                          }
                          className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-3 text-sm font-bold shadow-lg shadow-emerald-200 transition"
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

                  {/* USER CANCEL */}
                  {tab === "user" &&
                    res.status === "pending" && (
                      <div className="px-6 pb-6 pt-2 border-t border-gray-50 mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus(
                              res.id,
                              "cancelled"
                            )
                          }
                          className="w-full flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 text-white rounded-xl py-3 text-sm font-bold transition"
                        >
                          <XCircle className="w-4 h-4" />
                          Annuler la réservation
                        </button>
                      </div>
                    )}

                  {/* REVIEW */}
                  {tab === "user" &&
                    res.status === "completed" && (
                      <div className="px-6 pb-6 pt-4 border-t border-gray-50">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/listing/${res.listing_id}`
                            )
                          }
                          className="flex items-center gap-2 text-sm text-rose-500 hover:text-rose-600 font-bold transition"
                        >
                          <Star className="w-4 h-4 fill-rose-500" />
                          Laisser un avis
                        </button>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReservationsPage() {
  return (
    <ProtectedRoute>
      <ReservationsContent />
    </ProtectedRoute>
  );
}