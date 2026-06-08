"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Star, MapPin, Shield, Phone, Mail, ChevronLeft, MessageCircle, Calendar } from "lucide-react";
import Navbar from "../../../components/Navbar";
import api from "../../../lib/api";

function StarRow({ rating }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`} />
      ))}
    </div>
  );
}

export default function HostProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [host, setHost] = useState(null);
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get("/api/user").then(r => setMe(r.data)).catch(() => {});
    Promise.all([
      api.get(`/api/hosts/${id}`),
      api.get(`/api/hosts/${id}/listings`),
      api.get(`/api/hosts/${id}/reviews`),
    ]).then(([h, l, r]) => {
      setHost(h.data);
      setListings(Array.isArray(l.data) ? l.data : []);
      setReviews(Array.isArray(r.data) ? r.data : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const startConversation = () => {
    if (!me) { router.push("/auth/login"); return; }
    router.push(`/messages?with=${id}`);
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!host) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-gray-500">
      <p className="text-5xl mb-4">🐾</p>
      <p className="font-medium">Hôte introuvable</p>
      <Link href="/search" className="mt-3 text-rose-500 hover:underline text-sm">Retour à la recherche</Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <button type="button" onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6 transition">
          <ChevronLeft className="w-4 h-4" /> Retour
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
              <div className="w-24 h-24 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-3xl mx-auto mb-4">
                {host.avatar
                  ? <img src={host.avatar} alt="" className="w-24 h-24 rounded-full object-cover" />
                  : host.name?.[0]?.toUpperCase()
                }
              </div>
              <h1 className="text-xl font-bold text-gray-900">{host.name}</h1>
              {host.address && (
                <p className="text-sm text-gray-500 flex items-center justify-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" />{host.address}
                </p>
              )}
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className="text-xs bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-full font-medium">Hôte Expert</span>
                {avgRating && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{avgRating} ({reviews.length} avis)
                  </span>
                )}
              </div>
              {host.bio && <p className="text-sm text-gray-600 mt-4 text-left leading-relaxed">{host.bio}</p>}
              <button type="button" onClick={startConversation} className="mt-5 w-full flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold py-3 rounded-xl transition">
                <MessageCircle className="w-4 h-4" /> Réserver avec {host.name?.split(" ")[0]}
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-500" /> Coordonnées vérifiées
              </h3>
              <div className="space-y-2">
                {host.phone && <p className="text-sm text-gray-600 flex items-center gap-2"><Phone className="w-4 h-4 text-gray-400" />{host.phone}</p>}
                {host.email && <p className="text-sm text-gray-600 flex items-center gap-2"><Mail className="w-4 h-4 text-gray-400" />{host.email.replace(/(.{3}).*(@.*)/, "$1***$2")}</p>}
              </div>
              <p className="text-xs text-gray-400 mt-3">Aucun paiement requis pour le moment.</p>
            </div>

            {listings.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h3 className="font-semibold text-gray-900 mb-3">Annonces de cet hôte</h3>
                <div className="space-y-3">
                  {listings.slice(0, 3).map(l => (
                    <Link key={l.id} href={`/listing/${l.id}`} className="flex items-center gap-3 hover:bg-gray-50 rounded-xl p-2 transition">
                      <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        {l.photos?.[0] ? <img src={l.photos[0]} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl">🏠</div>}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900 truncate">{l.listing_title}</p>
                        <p className="text-xs text-gray-500">{l.price} $ / nuit</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-3">Expérience &amp; Expertise</h2>
              <p className="text-gray-600 leading-relaxed text-sm">
                {host.bio || "Passionné(e) par les animaux, je propose un environnement sûr et chaleureux pour votre compagnon."}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="font-bold text-gray-900 text-lg mb-1 flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                {avgRating ? `${avgRating} · ${reviews.length} avis` : "Avis des propriétaires"}
              </h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-400 mt-3">Aucun avis pour le moment.</p>
              ) : (
                <div className="space-y-4 mt-4">
                  {reviews.map(r => (
                    <div key={r.id} className="border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-sm">
                          {r.user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{r.user?.name}</p>
                          <StarRow rating={r.rating} />
                        </div>
                        <p className="ml-auto text-xs text-gray-400">
                          {new Date(r.created_at).toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}
                        </p>
                      </div>
                      {r.comment && <p className="text-sm text-gray-600 italic">&ldquo;{r.comment}&rdquo;</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6 flex items-center gap-5">
              <div className="text-5xl">🐾</div>
              <div>
                <p className="font-bold text-gray-900 mb-1">Voulez-vous devenir membre de la famille Petbnb ?</p>
                <p className="text-sm text-gray-600 mb-3">Rejoignez notre communauté d&apos;hôtes passionnés.</p>
                <Link href="/host/create" className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition">
                  <Calendar className="w-4 h-4" /> S&apos;inscrire comme hôte
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
