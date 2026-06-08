"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, PawPrint } from "lucide-react";
import { useAuth } from "../../../lib/AuthContext";

export default function LoginPage() {
  const [form, setForm]     = useState({ email: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const router              = useRouter();
  const searchParams        = useSearchParams();
  const redirectTo          = searchParams.get("redirect") || "/";
  const { login }           = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      router.push(user.role === "admin" ? "/admin" : redirectTo);
    } catch (err) {
      const message = err.response?.data?.message;
      setError(message || "Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-8 py-12 bg-white">
        <div className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 text-rose-500 font-bold text-xl mb-10">
            <PawPrint className="w-6 h-6 fill-rose-500" /> Petbnb
          </Link>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Bon retour !</h1>
          <p className="text-gray-500 mb-8">Connectez-vous à votre espace</p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Adresse e-mail
              </label>
              <input
                id="login-email" type="email" required placeholder="nom@exemple.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  id="login-password" type={showPwd ? "text" : "password"} required placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 transition"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-3 text-gray-400" aria-label="Afficher le mot de passe">
                  {showPwd ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-300 text-white font-bold py-3 rounded-xl transition mt-2"
            >
              {loading ? "Connexion..." : "Continuer"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Nouveau sur Petbnb ?{" "}
            <Link href="/auth/register" className="text-rose-500 font-semibold hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>

      {/* Right — visual */}
      <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-rose-400 to-orange-300 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white p-12">
            <div className="text-8xl mb-6">🐾</div>
            <h2 className="text-3xl font-black mb-4">Votre animal mérite le meilleur</h2>
            <p className="text-white/80 text-lg">Des hôtes passionnés, vérifiés et disponibles près de chez vous.</p>
          </div>
        </div>
        <div className="absolute top-10 left-10 w-32 h-32 rounded-full bg-white/10" />
        <div className="absolute bottom-20 right-20 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute top-1/2 right-10 w-20 h-20 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
