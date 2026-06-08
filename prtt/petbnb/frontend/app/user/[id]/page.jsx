"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, Shield, Phone, Mail, ChevronLeft, MessageCircle } from "lucide-react";
import Navbar from "../../../components/Navbar";
import api from "../../../lib/api";

export default function UserProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState(null);

  useEffect(() => {
    api.get("/api/user").then(r => setMe(r.data)).catch(() => {});
    api.get(`/api/users/${id}`)
      .then(res => {
        setUserProfile(res.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const startConversation = () => {
    if (!me) { router.push("/auth/login"); return; }
    router.push(`/messages?with=${id}`);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!userProfile) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-gray-500">
      <p className="text-5xl mb-4">👤</p>
      <p className="font-medium">Utilisateur introuvable</p>
      <button onClick={() => router.back()} className="mt-3 text-rose-500 hover:underline text-sm">Retour</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button type="button" onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6 transition">
          <ChevronLeft className="w-4 h-4" /> Retour
        </button>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-rose-100 to-rose-50"></div>
            
            <div className="relative z-10 w-32 h-32 rounded-full bg-white p-2 mx-auto mb-4 shadow-sm mt-8">
              <div className="w-full h-full rounded-full bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-4xl overflow-hidden">
                {userProfile.avatar
                  ? <img src={userProfile.avatar} alt="" className="w-full h-full object-cover" />
                  : userProfile.name?.[0]?.toUpperCase()
                }
              </div>
            </div>
            
            <h1 className="text-2xl font-black text-gray-900 relative z-10">{userProfile.name}</h1>
            
            {userProfile.address && (
              <p className="text-sm font-semibold text-gray-500 flex items-center justify-center gap-1 mt-2 relative z-10">
                <MapPin className="w-4 h-4 text-rose-400" />{userProfile.address}
              </p>
            )}
            
            {userProfile.bio && (
              <div className="mt-6 text-gray-600 text-sm leading-relaxed max-w-lg mx-auto relative z-10">
                <p className="italic">"{userProfile.bio}"</p>
              </div>
            )}
            
            <div className="mt-8 relative z-10">
              <button type="button" onClick={startConversation} className="mx-auto flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-black py-3 px-8 rounded-xl transition uppercase tracking-wider text-xs">
                <MessageCircle className="w-4 h-4" /> Contacter
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="font-black text-gray-900 mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
              <Shield className="w-5 h-5 text-emerald-500" /> Coordonnées
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {userProfile.phone && (
                <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-400 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Téléphone</p>
                    <p className="text-sm font-semibold text-gray-900">{userProfile.phone}</p>
                  </div>
                </div>
              )}
              
              {userProfile.email && (
                <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-gray-400 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Email</p>
                    <p className="text-sm font-semibold text-gray-900">{userProfile.email.replace(/(.{3}).*(@.*)/, "$1***$2")}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
