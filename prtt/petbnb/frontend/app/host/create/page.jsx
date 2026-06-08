"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Check, AlertTriangle } from "lucide-react";
import Navbar from "../../../components/Navbar";
import PhotoUpload from "../../../components/PhotoUpload";
import api from "../../../lib/api";
import ProtectedRoute from "../../../lib/ProtectedRoute";

const STEPS = ["Informations", "Détails", "Photos", "Tarif", "Vérification"];
const PET_TYPES = ["chien","chat","oiseau","poisson","tortue","lapin"];
const SPACE_TYPES = ["Appartement","Maison","Villa","Studio","Ferme"];
const SERVICES_LIST = ["Hébergement","Promenade","Visite chat","Garderie jour","Garderie nuit"];

const LOCATION_COORDINATES = {
  Casablanca: { lat: 33.5731, lng: -7.5898 },
  Rabat: { lat: 34.0209, lng: -6.8417 },
  Fès: { lat: 34.0181, lng: -5.0078 },
  Agadir: { lat: 30.4278, lng: -9.5981 },
  Tangier: { lat: 35.7595, lng: -5.8339 },
  Ouarzazate: { lat: 30.9070, lng: -6.8930 },
  Marrakech: { lat: 31.6295, lng: -7.9811 },
};

const EMPTY = {
  listing_title: "", description: "", pet_type: [],
  localisation: "", lat: "", lng: "", space_type: "", services: [],
  photos: [], price: "", available_from: "", available_until: "",
};

const resolveCoordinates = (location) => {
  if (!location) return null;
  const key = Object.keys(LOCATION_COORDINATES).find(city => location.toLowerCase().includes(city.toLowerCase()));
  return key ? LOCATION_COORDINATES[key] : null;
};

function StepInfo({ form, update }) {
  const suggested = resolveCoordinates(form.localisation);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-1">Titre de l&apos;annonce *</label>
        <input id="title" type="text" placeholder="Ex: Maison avec jardin pour vos toutous" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.listing_title} onChange={e => update({ listing_title: e.target.value })} required />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
        <textarea id="description" rows={4} placeholder="Décrivez votre espace, votre expérience..." className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 resize-none" value={form.description} onChange={e => update({ description: e.target.value })} />
      </div>
      <div>
        <label htmlFor="location" className="block text-sm font-semibold text-gray-700 mb-1">Localisation *</label>
        <input id="location" type="text" placeholder="Ville, quartier..." className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.localisation} onChange={e => {
          const location = e.target.value;
          const coords = resolveCoordinates(location);
          update({ localisation: location, ...(coords ? { lat: coords.lat.toString(), lng: coords.lng.toString() } : {}) });
        }} required />
        <p className="text-xs text-gray-400 mt-2">Utilisez une ville marocaine connue pour remplir automatiquement les coordonnées.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="latitude" className="block text-sm font-semibold text-gray-700 mb-1">Latitude</label>
          <input id="latitude" type="number" step="0.000001" placeholder="33.5731" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.lat} onChange={e => update({ lat: e.target.value })} />
        </div>
        <div>
          <label htmlFor="longitude" className="block text-sm font-semibold text-gray-700 mb-1">Longitude</label>
          <input id="longitude" type="number" step="0.000001" placeholder="-7.5898" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.lng} onChange={e => update({ lng: e.target.value })} />
        </div>
      </div>
      {suggested && (
        <p className="text-xs text-green-600">Coordonnées détectées pour {form.localisation}: {suggested.lat}, {suggested.lng}</p>
      )}
    </div>
  );
}

function StepDetails({ form, update }) {
  const toggle = (arr, key, val) => {
    const cur = form[key] || [];
    update({ [key]: cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val] });
  };
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Type d&apos;animaux acceptés *</p>
        <div className="flex flex-wrap gap-2">
          {PET_TYPES.map(t => (
            <button key={t} type="button"
              onClick={() => toggle(form.pet_type, "pet_type", t)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition ${form.pet_type?.includes(t) ? "bg-rose-500 text-white border-rose-500" : "border-gray-200 text-gray-600 hover:border-gray-400"}`}
            >{t}</button>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor="space-type" className="block text-sm font-semibold text-gray-700 mb-1">Type d&apos;espace</label>
        <select id="space-type" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm" value={form.space_type} onChange={e => update({ space_type: e.target.value })}>
          <option value="">Sélectionnez...</option>
          {SPACE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-3">Services proposés</p>
        <div className="flex flex-wrap gap-2">
          {SERVICES_LIST.map(s => (
            <button key={s} type="button"
              onClick={() => toggle(form.services, "services", s)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition ${form.services?.includes(s) ? "bg-gray-900 text-white border-gray-900" : "border-gray-200 text-gray-600 hover:border-gray-400"}`}
            >{s}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function StepPhotos({ form, update }) {
  return (
    <div>
      <p className="text-sm font-semibold text-gray-700 mb-3">Photos du logement (max 6)</p>
      <PhotoUpload value={form.photos} onChange={photos => update({ photos })} max={6} />
      <p className="text-xs text-gray-400 mt-2">Les photos augmentent vos chances de réservation.</p>
    </div>
  );
}

function StepPricing({ form, update }) {
  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="price" className="block text-sm font-semibold text-gray-700 mb-1">Votre tarif (MAD par nuit) *</label>
        <div className="relative">
          <span className="absolute left-4 top-3 text-gray-400 text-sm">MAD</span>
          <input id="price" type="number" min="0" step="1" placeholder="150" className="w-full border border-gray-200 rounded-xl pl-16 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.price} onChange={e => update({ price: e.target.value })} required />
        </div>
        <p className="text-xs text-gray-400 mt-1">Ce prix sera affiché dans les résultats de recherche.</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="avail-from" className="block text-sm font-semibold text-gray-700 mb-1">Disponible à partir du</label>
          <input id="avail-from" type="date" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.available_from} onChange={e => update({ available_from: e.target.value })} />
        </div>
        <div>
          <label htmlFor="avail-until" className="block text-sm font-semibold text-gray-700 mb-1">Disponible jusqu'au</label>
          <input id="avail-until" type="date" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300" value={form.available_until} onChange={e => update({ available_until: e.target.value })} />
        </div>
      </div>
    </div>
  );
}

function StepReview({ form }) {
  return (
    <div className="space-y-4 text-sm">
      <h3 className="font-semibold text-gray-900">Récapitulatif de votre annonce</h3>
      <div className="bg-gray-50 rounded-xl p-4 space-y-2">
        <p><span className="font-medium text-gray-600">Titre:</span> {form.listing_title || <span className="text-red-400">Manquant</span>}</p>
        <p><span className="font-medium text-gray-600">Localisation:</span> {form.localisation || <span className="text-red-400">Manquant</span>}</p>
        <p><span className="font-medium text-gray-600">Animaux:</span> {form.pet_type?.join(", ") || "Aucun"}</p>
        <p><span className="font-medium text-gray-600">Services:</span> {form.services?.join(", ") || "Aucun"}</p>
        <p><span className="font-medium text-gray-600">Coordonnées:</span> {form.lat && form.lng ? `${form.lat}, ${form.lng}` : "Non précisées"}</p>
        <p><span className="font-medium text-gray-600">Prix:</span> {form.price ? `${form.price} MAD / nuit` : <span className="text-red-400">Manquant</span>}</p>
        <p><span className="font-medium text-gray-600">Photos:</span> {form.photos?.length || 0} photo(s)</p>
      </div>
      <p className="text-xs text-gray-400">Vérifiez toutes les informations avant de publier votre annonce.</p>
    </div>
  );
}

function PublierAnnoncePage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const router = useRouter();

  const update = (data) => setForm(f => ({ ...f, ...data }));

  const next = () => { if (step < STEPS.length - 1) setStep(s => s + 1); };
  const back = () => { if (step > 0) setStep(s => s - 1); };

  const validateForm = () => {
    if (!form.listing_title?.trim()) {
      return "Le titre de l'annonce est requis.";
    }
    if (!form.price || Number(form.price) <= 0) {
      return "Le tarif doit être un montant positif.";
    }
    return "";
  };

  const handlePublishClick = () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setShowConfirmModal(true);
  };

  const submit = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setShowConfirmModal(false);
    setLoading(true);
    setError("");
    try {
      const suggestedCoords = resolveCoordinates(form.localisation);
      const lat = form.lat ? Number(form.lat) : suggestedCoords?.lat ?? null;
      const lng = form.lng ? Number(form.lng) : suggestedCoords?.lng ?? null;

      const { data } = await api.post("/api/listing", {
        listing_title: form.listing_title,
        description: form.description || null,
        pet_type: form.pet_type,
        localisation: form.localisation || null,
        lat,
        lng,
        space_type: form.space_type || null,
        services: form.services,
        photos: form.photos,
        price: Number(form.price),
        available_from: form.available_from || null,
        available_until: form.available_until || null,
      });
      router.push(`/listing/${data.data?.id || ""}`);
    } catch (err) {
      const errs = err.response?.data?.errors;
      setError(errs ? Object.values(errs).flat().join(" ") : "Erreur lors de la publication.");
    } finally {
      setLoading(false);
    }
  };

  const stepComponents = [
    <StepInfo key="info" form={form} update={update} />,
    <StepDetails key="details" form={form} update={update} />,
    <StepPhotos key="photos" form={form} update={update} />,
    <StepPricing key="pricing" form={form} update={update} />,
    <StepReview key="review" form={form} />,
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Publier une annonce</h1>
        <p className="text-gray-500 text-sm mb-8">Devenez hôte et gagnez de l&apos;argent en gardant des animaux.</p>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition ${i < step ? "bg-rose-500 text-white" : i === step ? "bg-gray-900 text-white" : "bg-gray-200 text-gray-400"}`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? "font-semibold text-gray-900" : "text-gray-400"}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? "bg-rose-300" : "bg-gray-200"}`} />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          {stepComponents[step]}
        </div>

        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

        {/* Navigation */}
        <div className="flex justify-between">
          <button type="button" onClick={back} disabled={step === 0} className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 transition">
            <ChevronLeft className="w-4 h-4" /> Précédent
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={next} className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-medium transition">
              Continuer <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button type="button" onClick={handlePublishClick} disabled={loading} className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white rounded-xl text-sm font-medium transition">
              {loading ? "Publication..." : "Publier l'annonce"}
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 animate-fade-in">
          <div className="bg-white rounded-[32px] border border-gray-100 shadow-2xl max-w-md w-full p-8 mx-4 transform transition-all duration-300 scale-100">
            <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mb-6">
              <AlertTriangle className="w-8 h-8 text-rose-500" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-3 leading-tight">Confirmer la publication</h2>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              Êtes-vous sûr de vouloir publier cette annonce ? Elle sera immédiatement visible sur la page d'accueil et accessible par tous les utilisateurs de PetBnB.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-5 py-3.5 border border-gray-200 hover:bg-gray-50 rounded-2xl text-sm font-bold text-gray-600 transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={submit}
                className="flex-1 px-5 py-3.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-rose-100 transition-all duration-200"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function HostCreatePage() {
  return (
    <ProtectedRoute>
      <PublierAnnoncePage />
    </ProtectedRoute>
  );
}
