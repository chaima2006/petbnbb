"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

import {
  ShieldCheck,
  Check,
  MessageCircle,
  ChevronLeft,
} from "lucide-react";

import Link from "next/link";

import Navbar from "../../../components/Navbar";

import api from "../../../lib/api";

export default function AnimalProfilePage() {
  const { id } = useParams();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/animals/${id}`)
      .then((animalResponse) => {
        console.log(animalResponse.data);
        setAnimal(animalResponse.data);
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-[3px] border-rose-100 border-t-rose-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400 bg-gray-50 font-bold">
        Animal non trouvé
      </div>
    );
  }

  // IMAGE CLEAN
  const image =
    animal.photo ||
    (Array.isArray(animal.photos) &&
      animal.photos.length > 0
      ? animal.photos[0]
      : null);



  return (
    <div className="min-h-screen flex flex-col bg-gray-50/30">
      {/* NAVBAR */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      {/* CONTENT */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-10">
          {/* BACK */}
          <Link
            href="/search"
            className="inline-flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-rose-500 transition mb-8"
          >
            <ChevronLeft className="w-4 h-4" />
            Explorer d&apos;autres animaux
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* LEFT */}
            <div className="lg:col-span-2 space-y-8">
              {/* IMAGE */}
              <div className="rounded-[40px] overflow-hidden aspect-[16/10] bg-gray-100 shadow-xl relative">
                {image ? (
                  <img
                    src={image}
                    alt={animal.name}
                    className="w-full h-full object-cover hover:scale-105 transition duration-700"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-300">
                    <div className="text-center">
                      <p className="text-6xl mb-3">
                        🐾
                      </p>

                      <p className="font-bold text-sm uppercase tracking-widest">
                        Aucune image
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* HEADER */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h1 className="text-5xl font-black text-gray-900 tracking-tight mb-2">
                    {animal.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">
                    <span className="text-rose-500">
                      {animal.type}
                    </span>

                    <span>•</span>

                    <span>
                      {animal.age || "N/A"}
                    </span>

                    <span>•</span>

                    <span>
                      {animal.sex || "N/A"}
                    </span>
                  </div>
                </div>

              </div>

              <div className="h-px bg-gray-100" />

              {/* DESCRIPTION */}
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-gray-900">
                  À propos de {animal.name}
                </h2>

                <p className="text-gray-500 leading-relaxed text-lg">
                  {animal.description ||
                    "Aucune description disponible."}
                </p>
              </div>

              {/* CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* HEALTH */}
                <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                  <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs flex items-center gap-2 mb-6">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    Santé & Sécurité
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                      <span className="text-sm font-bold text-gray-400">
                        Vaccination
                      </span>

                      <span className="text-sm font-black text-gray-900">
                        {animal.vaccination_status ||
                          "Non renseigné"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                      <span className="text-sm font-bold text-gray-400">
                        Notes médicales
                      </span>

                      <span className="text-sm font-black text-gray-900">
                        {animal.medical_notes ||
                          "Aucune"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* HABITS */}
                <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                  <h3 className="font-black text-gray-900 uppercase tracking-widest text-xs flex items-center gap-2 mb-6">
                    <Check className="w-4 h-4 text-rose-500" />
                    Habitudes
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                      <span className="text-sm font-bold text-gray-400">
                        Repas / jour
                      </span>

                      <span className="text-sm font-black text-gray-900">
                        {animal.meals_per_day ||
                          "Non renseigné"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                      <span className="text-sm font-bold text-gray-400">
                        Nuit
                      </span>

                      <span className="text-sm font-black text-gray-900">
                        {animal.night_habits ||
                          "Calme"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="space-y-8">
              {/* OWNER */}
              <div className="bg-gray-900 rounded-[40px] p-10 text-white shadow-xl">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-rose-500 flex items-center justify-center text-2xl font-black overflow-hidden">
                    {animal.user?.avatar ? (
                      <img
                        src={animal.user.avatar}
                        alt={animal.user?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      animal.user?.name?.[0] ||
                      "U"
                    )}
                  </div>

                  <div>
                    <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">
                      Propriétaire
                    </p>

                    <p className="text-xl font-black">
                      {animal.user?.name}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/messages?userId=${animal.user_id}`}
                  className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] transition flex items-center justify-center gap-3"
                >
                  <MessageCircle className="w-5 h-5" />
                  Contacter le proprio
                </Link>
              </div>


            </div>
          </div>
        </div>
      </main>
    </div>
  );
}