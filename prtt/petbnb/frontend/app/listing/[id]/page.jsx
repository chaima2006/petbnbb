"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, Star, ChevronLeft, Calendar, Shield, MessageCircle } from "lucide-react";
import Link from "next/link";
import Navbar from "../../../components/Navbar";
import api from "../../../lib/api";
import { useAuth } from "../../../lib/AuthContext";
import { differenceInDays, format } from "date-fns";
import ChatModal from "../../../components/ChatModal";

function BookingCard({ listing, onContact }) {
  const [dates, setDates] = useState({ from: "", to: "" });
  const [pets, setPets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();

  const nights = dates.from && dates.to ? Math.max(0, differenceInDays(new Date(dates.to), new Date(dates.from))) : 0;
  const subtotal = nights * (listing?.price || 0) * pets;
  const fee = Math.round(subtotal * 0.12);

  const reserve = async () => {
    if (!dates.from || !dates.to || nights <= 0) {
      setMsg("Sélectionnez des dates valides.");
      return;
    }

    if (listing?.available_from && listing?.available_until) {
      const reqStart = new Date(dates.from);
      const reqEnd = new Date(dates.to);
      const availStart = new Date(listing.available_from);
      const availEnd = new Date(listing.available_until);
      
      if (reqStart < availStart || reqEnd > availEnd) {
        setMsg("Les dates doivent être incluses dans la période de disponibilité.");
        return;
      }
    }

    setLoading(true);
    setMsg("");
    try {
      await api.post("/api/reservations", {
        listing_id: listing.id,
        date_start: dates.from,
        date_end: dates.to,
        num_pets: pets,
      });
      router.push("/reservations");
    } catch (err) {
      if (err.response?.status === 401) {
        router.push(`/auth/login?redirect=/listing/${listing.id}`);
        return;
      }
      setMsg(err.response?.data?.message || "Erreur lors de la réservation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-[32px] border border-gray-100 shadow-xl shadow-gray-200/50 p-8 sticky top-24">
      <div className="flex items-baseline gap-1 mb-1">
        <span className="text-3xl font-black text-gray-900">{listing?.price} MAD</span>
        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">/ nuit</span>
      </div>
      <div className="flex items-center gap-1.5 text-xs mb-6">
        <Star className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
        <span className="font-black text-gray-900">4.8</span>
        <span className="text-gray-300 font-bold uppercase tracking-tighter">· 12 avis</span>
      </div>

      <div className="border border-gray-100 rounded-2xl overflow-hidden mb-6 bg-gray-50/30">
        <div className="grid grid-cols-2 divide-x divide-gray-100">
          <div className="p-4">
            <label htmlFor="date-from" className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Arrivée</label>
            <input 
              id="date-from" 
              type="date" 
              className="w-full text-sm font-bold bg-transparent outline-none text-gray-900" 
              value={dates.from} 
              min={listing?.available_from ? format(new Date(listing.available_from), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd")} 
              max={listing?.available_until ? format(new Date(listing.available_until), "yyyy-MM-dd") : undefined}
              onChange={e => setDates(d => ({ ...d, from: e.target.value }))} 
            />
          </div>
          <div className="p-4">
            <label htmlFor="date-to" className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Départ</label>
            <input 
              id="date-to" 
              type="date" 
              className="w-full text-sm font-bold bg-transparent outline-none text-gray-900" 
              value={dates.to} 
              min={dates.from || (listing?.available_from ? format(new Date(listing.available_from), "yyyy-MM-dd") : format(new Date(), "yyyy-MM-dd"))} 
              max={listing?.available_until ? format(new Date(listing.available_until), "yyyy-MM-dd") : undefined}
              onChange={e => setDates(d => ({ ...d, to: e.target.value }))} 
            />
          </div>
        </div>
        <div className="border-t border-gray-100 p-4">
          <label htmlFor="pets-count" className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Animaux</label>
          <select id="pets-count" className="w-full text-sm font-bold bg-transparent outline-none text-gray-900" value={pets} onChange={e => setPets(Number(e.target.value))}>
            {[1,2,3].map(n => <option key={n} value={n}>{n} animal{n > 1 ? "x" : ""}</option>)}
          </select>
        </div>
      </div>

      {nights > 0 && (
        <div className="space-y-3 mb-6 text-sm">
          <div className="flex justify-between font-medium text-gray-500">
            <span>{listing?.price} MAD × {nights} nuits × {pets} {pets > 1 ? 'animaux' : 'animal'}</span>
            <span className="font-bold text-gray-900">{subtotal} MAD</span>
          </div>
          <div className="flex justify-between font-medium text-gray-500">
            <span>Frais de service</span>
            <span className="font-bold text-gray-900">{fee} MAD</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-gray-50">
            <span className="text-base font-black text-gray-900 uppercase tracking-tight">Total</span>
            <span className="text-xl font-black text-rose-500">{subtotal + fee} MAD</span>
          </div>
        </div>
      )}

      {msg && <div className="p-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold mb-4 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        {msg}
      </div>}

      <button 
        type="button" 
        onClick={reserve} 
        disabled={loading} 
        className="w-full bg-gray-900 hover:bg-rose-500 disabled:bg-gray-200 text-white font-black py-4 rounded-2xl transition-all duration-300 uppercase text-xs tracking-widest shadow-xl shadow-gray-200"
      >
        {loading ? "Réserver..." : "Réserver maintenant"}
      </button>

      <button
        onClick={onContact}
        className="w-full mt-3 flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 border border-gray-100 font-black py-4 rounded-2xl transition-all duration-300 uppercase text-xs tracking-widest shadow-sm"
      >
        <MessageCircle className="w-4 h-4 text-rose-500" /> Contacter l&apos;hôte
      </button>
      
      <p className="text-[10px] font-bold text-gray-400 text-center mt-4 uppercase tracking-[0.2em]">Aucun débit immédiat</p>
    </div>
  );
}

export default function ListingPage() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    Promise.all([
      api.get(`/api/listing/${id}`),
      api.get(`/api/listings/${id}/reviews`),
    ]).then(([lr, rr]) => {
      setListing(lr.data?.data || lr.data);
      setReviews(Array.isArray(rr.data) ? rr.data : []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!listing) return <div className="min-h-screen flex items-center justify-center text-gray-500">Hébergement introuvable</div>;

  const photos = listing.photos || [];
  const avgRating = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Link href="/" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-4 transition">
          <ChevronLeft className="w-4 h-4" /> Retour
        </Link>

        <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">{listing.listing_title}</h1>
        <div className="flex items-center gap-6 text-xs font-bold text-gray-400 uppercase tracking-widest mb-8">
          {avgRating && <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /><span className="text-gray-900 font-black">{avgRating}</span> · {reviews.length} avis</span>}
          <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" />{listing.localisation}</span>
        </div>

        <div className="rounded-[40px] overflow-hidden aspect-[21/9] bg-gray-100 mb-12 shadow-2xl shadow-gray-200/50 group">
          {photos[0] ? <img src={photos[0]} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 ease-out" /> : <div className="w-full h-full flex items-center justify-center text-8xl bg-rose-50/30">🏠</div>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-2">À propos de cet hébergement</h2>
              <p className="text-gray-600 leading-relaxed">{listing.description || "Aucune description disponible."}</p>
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Services</h2>
              <div className="flex flex-wrap gap-2">
                {(Array.isArray(listing.services) ? listing.services : []).map(s => (
                  <span key={s} className="px-3 py-1.5 bg-gray-50 border border-gray-200 text-sm rounded-xl text-gray-700">{s}</span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-3">Avis</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500">Aucun avis pour le moment. Soyez le premier à commenter.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.slice(0, 3).map(r => (
                    <div key={r.id} className="border border-gray-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-sm font-bold">
                          {r.user?.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{r.user?.name}</p>
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-3 h-3 ${i < r.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                            ))}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-3">Laisser un avis</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="rating" className="block text-sm font-semibold text-gray-700 mb-1">Note</label>
                  <select id="rating" value={rating} onChange={e => setRating(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300">
                    {[5,4,3,2,1].map(value => <option key={value} value={value}>{value} étoiles</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="comment" className="block text-sm font-semibold text-gray-700 mb-1">Commentaire</label>
                  <textarea id="comment" rows={4} value={comment} onChange={e => setComment(e.target.value)} placeholder="Racontez votre expérience" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none" />
                </div>
                {reviewMessage && <p className="text-sm text-red-500">{reviewMessage}</p>}
                <button type="button" onClick={async () => {
                  if (!rating) return setReviewMessage("Veuillez sélectionner une note.");
                  setReviewLoading(true);
                  try {
                    const res = await api.post("/api/reviews", { listing_id: listing.id, rating, comment });
                    setReviews(prev => [res.data, ...prev]);
                    setComment("");
                    setRating(5);
                    setReviewMessage("Merci pour votre avis !");
                  } catch (err) {
                    setReviewMessage(err.response?.data?.message || "Erreur lors de l'envoi.");
                  } finally {
                    setReviewLoading(false);
                  }
                }} disabled={reviewLoading} className="bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white rounded-xl px-5 py-3 text-sm font-semibold transition">
                  {reviewLoading ? "Envoi..." : "Publier mon avis"}
                </button>
              </div>
            </div>
          </div>

          <div><BookingCard listing={listing} onContact={() => setIsChatOpen(true)} /></div>
        </div>
      </div>

      <ChatModal 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        targetUser={listing.user} 
      />
    </div>
  );
}
