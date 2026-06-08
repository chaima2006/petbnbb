"use client";

import { useState, useEffect } from "react";

import {
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Eye,
} from "lucide-react";

import Link from "next/link";

import Navbar from "../../components/Navbar";

import api from "../../lib/api";

import ProtectedRoute from "../../lib/ProtectedRoute";

import { useAuth } from "../../lib/AuthContext";

import { getAnimalImage } from "../../lib/utils";

const TYPES = [
  "Chien",
  "Chat",
  "Oiseau",
  "Poisson",
  "Tortue",
  "Lapin",
];

const VACCINATION = [
  "Totalement vacciné",
  "Partiellement",
  "Pas encore",
];

const emptyForm = {
  name: "",
  type: "Chien",
  age: "",
  sex: "Mâle",
  vaccination_status:
    "Totalement vacciné",
  medical_notes: "",
  food_type: "",
  meals_per_day: 2,
  night_habits: "",
  social: "",
  preferred_hours: "",
  behavior_notes: "",
  photo: null,
};

function AnimalsContent() {
  const { user } = useAuth();

  const [animals, setAnimals] =
    useState([]);

  const [showForm, setShowForm] =
    useState(false);

  const [editId, setEditId] =
    useState(null);

  const [form, setForm] =
    useState(emptyForm);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    if (!user) return;

    api
      .get("/api/animals")
      .then((r) =>
        setAnimals(
          Array.isArray(r.data)
            ? r.data
            : []
        )
      )
      .catch((err) =>
        console.error(err)
      )
      .finally(() =>
        setLoading(false)
      );
  }, [user]);

  const save = async () => {
    try {
      if (editId) {
        const { data } =
          await api.put(
            `/api/animals/${editId}`,
            form
          );

        setAnimals((prev) =>
          prev.map((a) =>
            a.id === editId
              ? data
              : a
          )
        );
      } else {
        const { data } =
          await api.post(
            "/api/animals",
            form
          );

        setAnimals((prev) => [
          ...prev,
          data,
        ]);
      }

      setShowForm(false);

      setEditId(null);

      setForm(emptyForm);
    } catch (err) {
      console.error(err);
    }
  };

  const remove = async (id) => {
    if (
      !window.confirm(
        "Supprimer cet animal ?"
      )
    )
      return;

    try {
      await api.delete(
        `/api/animals/${id}`
      );

      setAnimals((prev) =>
        prev.filter(
          (a) => a.id !== id
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (animal) => {
    setForm({
      ...emptyForm,
      ...animal,
    });

    setEditId(animal.id);

    setShowForm(true);
  };

  const field = (
    key,
    label,
    type = "text",
    opts = null
  ) => (
    <div>
      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">
        {label}
      </label>

      {opts ? (
        <select
          className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100"
          value={form[key] || ""}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              [key]:
                e.target.value,
            }))
          }
        >
          {opts.map((o) => (
            <option
              key={o}
              value={o}
            >
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-100"
          value={form[key] || ""}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              [key]:
                type ===
                "number"
                  ? Number(
                      e.target
                        .value
                    )
                  : e.target
                      .value,
            }))
          }
        />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* NAVBAR */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <Navbar />
      </div>

      <div className="max-w-5xl mx-auto py-12 px-4">
        {/* HEADER */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-black text-gray-900">
              Mes Animaux
            </h1>

            <p className="text-sm text-gray-400 mt-1">
              Gérez vos animaux
              facilement.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm(true);

              setEditId(null);

              setForm(
                emptyForm
              );
            }}
            className="flex items-center gap-2 bg-gray-900 hover:bg-rose-500 text-white rounded-2xl px-6 py-3 text-sm font-bold transition"
          >
            <Plus className="w-4 h-4" />
            Ajouter
          </button>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-[3px] border-rose-100 border-t-rose-500 rounded-full animate-spin" />
          </div>
        ) : animals.length === 0 ? (
          <div className="bg-white rounded-[32px] border border-gray-100 p-16 text-center shadow-sm">
            <p className="text-6xl mb-4">
              🐾
            </p>

            <h2 className="text-xl font-black text-gray-900">
              Aucun animal
            </h2>

            <p className="text-sm text-gray-400 mt-2">
              Ajoutez votre
              premier animal.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {animals.map((a) => (
              <div
                key={a.id}
                className="bg-white rounded-[32px] border border-gray-100 shadow-sm p-6 flex gap-5 group"
              >
                {/* IMAGE */}
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 shrink-0">
                  <img
                    src={
                      a.photo
                        ? a.photo
                        : getAnimalImage(
                            a.type
                          )
                    }
                    alt={a.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* INFOS */}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-black text-gray-900 text-lg">
                        {a.name}
                      </h3>

                      <p className="text-xs font-bold text-rose-400 uppercase tracking-wider mt-1">
                        {a.type} •{" "}
                        {a.age} •{" "}
                        {a.sex}
                      </p>

                      <div className="flex items-center gap-1 mt-3">
                        <Check className="w-3 h-3 text-emerald-500" />

                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          {
                            a.vaccination_status
                          }
                        </p>
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                      <Link
                        href={`/animals/${a.id}`}
                        className="p-2 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-rose-500"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          openEdit(a)
                        }
                        className="p-2 rounded-xl hover:bg-gray-50 text-gray-400 hover:text-gray-900"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          remove(a.id)
                        }
                        className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* MODAL */}
        {showForm && (
          <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
              {/* TOP */}
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-gray-900">
                    {editId
                      ? "Modifier"
                      : "Ajouter"}{" "}
                    un animal
                  </h2>

                  <p className="text-sm text-gray-400 mt-1">
                    Remplissez les
                    informations.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* BODY */}
              <div className="p-8 overflow-y-auto space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  {field(
                    "name",
                    "Nom"
                  )}

                  {field(
                    "type",
                    "Type",
                    "text",
                    TYPES
                  )}

                  {field(
                    "age",
                    "Âge"
                  )}

                  {field(
                    "sex",
                    "Sexe",
                    "text",
                    [
                      "Mâle",
                      "Femelle",
                    ]
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {field(
                    "vaccination_status",
                    "Vaccination",
                    "text",
                    VACCINATION
                  )}

                  {field(
                    "meals_per_day",
                    "Repas / jour",
                    "number"
                  )}
                </div>

                {/* PHOTO */}
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1.5 block">
                    Photo
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file =
                        e.target
                          .files[0];

                      if (!file)
                        return;

                      const reader =
                        new FileReader();

                      reader.onloadend =
                        () => {
                          setForm(
                            (
                              f
                            ) => ({
                              ...f,
                              photo:
                                reader.result,
                            })
                          );
                        };

                      reader.readAsDataURL(
                        file
                      );
                    }}
                    className="w-full border border-gray-100 bg-gray-50/50 rounded-xl px-4 py-3 text-sm"
                  />

                  {form.photo && (
                    <img
                      src={
                        form.photo
                      }
                      alt="preview"
                      className="w-32 h-32 object-cover rounded-2xl mt-4 border border-gray-100"
                    />
                  )}
                </div>

                {field(
                  "medical_notes",
                  "Notes médicales"
                )}

                {field(
                  "food_type",
                  "Type nourriture"
                )}

                {field(
                  "night_habits",
                  "Habitudes nocturnes"
                )}

                {field(
                  "social",
                  "Sociable ?"
                )}

                {field(
                  "preferred_hours",
                  "Heures préférées"
                )}

                {field(
                  "behavior_notes",
                  "Comportement"
                )}
              </div>

              {/* FOOTER */}
              <div className="p-8 border-t border-gray-100 bg-gray-50 flex gap-4">
                <button
                  type="button"
                  onClick={() =>
                    setShowForm(false)
                  }
                  className="flex-1 py-3 rounded-2xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition"
                >
                  Annuler
                </button>

                <button
                  type="button"
                  onClick={save}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl py-3 text-sm font-bold transition flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />

                  {editId
                    ? "Mettre à jour"
                    : "Enregistrer"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnimalsPage() {
  return (
    <ProtectedRoute>
      <AnimalsContent />
    </ProtectedRoute>
  );
}