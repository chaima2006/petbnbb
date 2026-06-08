"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Camera, Save, MapPin, Phone, User as UserIcon, Loader2 } from "lucide-react";
import Link from "next/link";
import Navbar from "../../../components/Navbar";
import ProtectedRoute from "../../../lib/ProtectedRoute";
import api from "../../../lib/api";
import { useAuth } from "../../../lib/AuthContext";
import { uploadToCloudinary } from "../../../lib/cloudinary";

function EditProfilContent() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    avatar: "",
    password: "",
    password_confirmation: "",
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const router = useRouter();

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        avatar: user.avatar || "",
        password: "",
        password_confirmation: "",
      });
    }
  }, [user]);

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage({ type: "", text: "" });
    try {
      const url = await uploadToCloudinary(file);
      setForm((f) => ({ ...f, avatar: url }));
      setMessage({ type: "success", text: "Photo mise à jour !" });
    } catch (err) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Create a copy of the form data
      const payload = { ...form };
      // Remove password fields if they are empty
      if (!payload.password) {
        delete payload.password;
        delete payload.password_confirmation;
      }

      const { data } = await api.put("/api/user/profile", payload);
      setUser(data.user || data);
      setMessage({ type: "success", text: "Profil mis à jour avec succès !" });
      setTimeout(() => router.push("/mon-profil"), 1500);
    } catch (err) {
      setMessage({ 
        type: "error", 
        text: err.response?.data?.message || "Erreur lors de la mise à jour du profil." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/30 pb-20">
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        <Link 
          href="/mon-profil" 
          className="inline-flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-rose-500 transition mb-8"
        >
          <ChevronLeft className="w-4 h-4" /> Retour au profil
        </Link>

        <div className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-10 border-b border-gray-50 bg-white sticky top-0 z-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Modifier le Profil</h1>
              <p className="text-gray-400 font-medium text-sm mt-1">Personnalisez vos informations publiques.</p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
              <UserIcon className="w-8 h-8" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-10 space-y-8">
            {/* Avatar Section */}
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative group">
                <div className="w-32 h-32 rounded-full bg-gray-50 border-4 border-white shadow-xl overflow-hidden flex items-center justify-center text-4xl font-black text-rose-500 uppercase">
                  {uploading ? (
                    <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
                  ) : form.avatar ? (
                    <img src={form.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    form.name?.[0] || "U"
                  )}
                </div>
                <label 
                  className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-gray-900 text-white flex items-center justify-center hover:bg-rose-500 transition-colors shadow-lg cursor-pointer"
                >
                  <Camera className="w-5 h-5" />
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} disabled={uploading} />
                </label>
              </div>
              <input 
                type="text" 
                placeholder="URL de l'image de profil" 
                className="w-full max-w-xs border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all text-center"
                value={form.avatar}
                onChange={(e) => setForm({...form, avatar: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nom complet</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                  <input 
                    type="text" 
                    required
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-100 bg-gray-50/50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                    value={form.name}
                    onChange={(e) => setForm({...form, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Numéro de téléphone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                  <input 
                    type="tel" 
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-100 bg-gray-50/50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                    value={form.phone}
                    onChange={(e) => setForm({...form, phone: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Adresse / Ville</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-3.5 w-4 h-4 text-gray-300" />
                <input 
                  type="text" 
                  className="w-full pl-11 pr-4 py-3.5 border border-gray-100 bg-gray-50/50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                  value={form.address}
                  onChange={(e) => setForm({...form, address: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nouveau mot de passe</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-gray-300">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  <input 
                    type="password" 
                    placeholder="Laisser vide pour ne pas changer"
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-100 bg-gray-50/50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                    value={form.password}
                    onChange={(e) => setForm({...form, password: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Confirmer le mot de passe</label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-gray-300">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  </span>
                  <input 
                    type="password" 
                    className="w-full pl-11 pr-4 py-3.5 border border-gray-100 bg-gray-50/50 rounded-2xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-100 transition-all"
                    value={form.password_confirmation}
                    onChange={(e) => setForm({...form, password_confirmation: e.target.value})}
                  />
                </div>
              </div>
            </div>

            {message.text && (
              <div className={`p-4 rounded-2xl text-sm font-bold flex items-center gap-3 ${message.type === "success" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"}`}>
                <div className={`w-2 h-2 rounded-full ${message.type === "success" ? "bg-emerald-500" : "bg-rose-500"}`} />
                {message.text}
              </div>
            )}

            <div className="pt-4">
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gray-900 hover:bg-rose-500 text-white font-black py-4 rounded-2xl text-xs uppercase tracking-[0.2em] transition-all duration-500 shadow-xl shadow-gray-200 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? "Mise à jour..." : (
                  <>
                    <Save className="w-4 h-4" /> Enregistrer les modifications
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function EditProfilPage() {
  return (
    <ProtectedRoute>
      <EditProfilContent />
    </ProtectedRoute>
  );
}
