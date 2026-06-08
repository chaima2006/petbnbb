"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Menu, PawPrint, MessageCircle } from "lucide-react";
import { useAuth } from "../lib/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    router.push("/auth/login");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?location=${encodeURIComponent(searchQuery)}`);
    }
  };

  const isHome = pathname === "/";

  return (
    <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-black text-2xl text-rose-500 shrink-0 tracking-tighter">
          <PawPrint className="w-8 h-8 fill-rose-500 text-rose-500" />
          Petbnb
        </Link>

        {/* Search bar — desktop — Only on HOME */}
        {isHome ? (
          <form onSubmit={handleSearch} className="hidden md:flex items-center gap-3 border border-gray-100 bg-gray-50/50 rounded-full pl-6 pr-2 py-1.5 hover:shadow-lg transition-all duration-300 flex-1 max-w-md focus-within:ring-2 focus-within:ring-rose-100 focus-within:bg-white focus-within:border-rose-200 group">
            <Search className="w-4 h-4 text-gray-400 shrink-0 group-focus-within:text-rose-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Chercher une ville (ex: Casablanca)..." 
              className="flex-1 bg-transparent outline-none text-sm font-bold text-gray-900 placeholder:text-gray-400 placeholder:font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-5 py-2 text-xs font-black uppercase tracking-widest transition-colors shadow-lg shadow-rose-100">
              Rechercher
            </button>
          </form>
        ) : (
          <div className="flex-1" /> // Spacer when not home
        )}

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1">
          <Link href="/search" className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all">
            Explorer
          </Link>
          <Link href="/host/create" className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all">
            Héberger
          </Link>
        </div>

        {/* User menu */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              {pathname !== "/" && (
                <Link href="/messages" className="relative p-2.5 hover:bg-gray-50 rounded-2xl transition-all group" title="Messages">
                  <MessageCircle className="w-6 h-6 text-gray-400 group-hover:text-rose-500 transition-colors" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white shadow-sm" />
                </Link>
              )}
              
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-3 border border-gray-100 bg-white rounded-full pl-2 pr-4 py-1.5 hover:shadow-xl transition-all duration-300 active:scale-95"
                >
                  <div className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center text-xs font-black border-2 border-white shadow-md">
                    {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover rounded-full" /> : user.name?.[0]?.toUpperCase()}
                  </div>
                  <Menu className="w-4 h-4 text-gray-400" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-4 w-64 bg-white rounded-[32px] shadow-2xl border border-gray-50 p-3 z-50 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="px-5 py-4 border-b border-gray-50 mb-2">
                      <p className="font-black text-gray-900 leading-none mb-1">{user.name}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate">{user.email}</p>
                    </div>
                    
                    <div className="space-y-1">
                      {[
                        { href: "/mon-profil", label: "Profil & Compte" },

                        { href: "/reservations", label: "Mes Réservations" },

                        ...(user?.role === "host" || user?.is_host
                          ? [
                              {
                                href: "/host/reservations",
                                label: "Réservations Hôte",
                              },
                            ]
                          : []),

                        { href: "/my-animals", label: "Mes animaux" },

                        { href: "/messages", label: "Discussion" },

                        ...(user.role === "admin"
                          ? [{ href: "/admin", label: "Administration" }]
                          : []),
                      ].map(item => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="block px-5 py-3 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                          onClick={() => setMenuOpen(false)}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-gray-50 mt-3 pt-2">
                      <button 
                        type="button" 
                        onClick={handleLogout} 
                        className="w-full text-left px-5 py-3 text-xs font-black uppercase tracking-widest text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                      >
                        Quitter
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-rose-500 transition-colors">
                Connexion
              </Link>
              <Link href="/auth/register" className="px-6 py-2.5 text-xs font-black uppercase tracking-widest bg-gray-900 text-white hover:bg-rose-500 rounded-2xl transition-all shadow-xl shadow-gray-200">
                Inscription
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
