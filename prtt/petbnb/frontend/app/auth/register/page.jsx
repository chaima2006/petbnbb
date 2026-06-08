"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, PawPrint, Check } from "lucide-react";
import { useAuth } from "../../../lib/AuthContext";

export default function RegisterPage() {
const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    password_confirmation: "",
    role: "user",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [agreed, setAgreed]   = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const router                = useRouter();
  const { register }          = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) { setError("Veuillez accepter les conditions."); return; }
    if (form.password !== form.password_confirmation) { setError("Les mots de passe ne correspondent pas."); return; }
    setError("");
    setLoading(true);
    try {
      await register(form);
      router.push("/");
    } catch (err) {
      const errors  = err.response?.data?.errors;
      const message = err.response?.data?.message;
      if (errors)       setError(Object.values(errors).flat().join(" "));
      else if (message) setError(message);
      else              setError("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const field = (id, label, key, type = "text", placeholder = "") => (
    <div>
      <label htmlFor={id} className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">{label}</label>
      <input
        id={id} type={type} required placeholder={placeholder}
        className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
      />
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8">
        <Link href="/" className="flex items-center gap-2 text-rose-500 font-bold text-xl mb-8">
          <PawPrint className="w-6 h-6 fill-rose-500" /> Petbnb
        </Link>
        <h1 className="text-2xl font-black text-gray-900 mb-1">Créer un compte</h1>
        <p className="text-gray-500 text-sm mb-6">Rejoignez la communauté Petbnb</p>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {field("reg-name",    "Nom complet",   "name",    "text",     "Votre nom")}
          {field("reg-email",   "Adresse e-mail","email",   "email",    "nom@exemple.com")}
          {field("reg-address", "Adresse",       "address", "text",     "Votre adresse")}

          <div>
            <label
              htmlFor="reg-role"
              className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5"
            >
              Type de compte
            </label>

            <select
              id="reg-role"
              value={form.role}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  role: e.target.value,
                }))
              }
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
            >
              <option value="user">Client</option>
              <option value="host">Hôte</option>
            </select>
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Mot de passe</label>
            <div className="relative">
              <input
                id="reg-password" type={showPwd ? "text" : "password"} required placeholder="••••••••"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-3 text-gray-400" aria-label="Afficher">
                {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {field("reg-confirm", "Confirmer le mot de passe", "password_confirmation", showPwd ? "text" : "password", "••••••••")}

          <div className="flex items-center gap-3">
            <button
              type="button" onClick={() => setAgreed(!agreed)}
              className={`w-5 h-5 rounded flex items-center justify-center border-2 transition shrink-0 ${agreed ? "bg-rose-500 border-rose-500" : "border-gray-300"}`}
              aria-label="Accepter les conditions"
            >
              {agreed && <Check className="w-3 h-3 text-white" />}
            </button>
            <label className="text-sm text-gray-600">
              J&apos;accepte les{" "}
              <Link href="#" className="text-rose-500 hover:underline">conditions d&apos;utilisation</Link>
            </label>
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-bold py-3 rounded-xl transition"
          >
            {loading ? "Création..." : "Créer mon compte"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Déjà un compte ?{" "}
          <Link href="/auth/login" className="text-rose-500 font-semibold hover:underline">Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
