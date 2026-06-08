"use client";
import Link from "next/link";
import { Facebook, Instagram, Twitter, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-2xl font-black text-rose-500 mb-4 block italic">
              petbnb<span className="text-gray-900 not-italic">.</span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              La plateforme préférée des propriétaires d&apos;animaux pour trouver des hôtes de confiance partout au Maroc.
            </p>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Hébergement</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/search" className="hover:text-rose-500 transition">Trouver un hôte</Link></li>
              <li><Link href="/host/create" className="hover:text-rose-500 transition">Devenir hôte</Link></li>
              <li><Link href="/listing" className="hover:text-rose-500 transition">Explorer les villes</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Assistance</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="#" className="hover:text-rose-500 transition">Centre d&apos;aide</Link></li>
              <li><Link href="#" className="hover:text-rose-500 transition">Sécurité</Link></li>
              <li><Link href="#" className="hover:text-rose-500 transition">Conditions d&apos;utilisation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Suivez-nous</h4>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition shadow-sm">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition shadow-sm">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-rose-50 hover:text-rose-500 transition shadow-sm">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="pt-8 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium text-gray-400 uppercase tracking-widest">
          <p>© 2026 PETBNB MAROC. TOUS DROITS RÉSERVÉS.</p>
          <div className="flex items-center gap-1">
            FAIT AVEC <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> POUR LES ANIMAUX
          </div>
        </div>
      </div>
    </footer>
  );
}
