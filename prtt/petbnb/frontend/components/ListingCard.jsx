"use client";
import { useState } from "react";
import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import PropTypes from "prop-types";


function stableRating(id) {
  return (((id * 9301 + 49297) % 233280) / 233280 * 4 + 1).toFixed(1);
}

export default function ListingCard({ listing }) {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const photos = listing.photos || [];
  const petTypes = Array.isArray(listing.pet_type) 
    ? listing.pet_type 
    : (typeof listing.pet_type === 'string' ? JSON.parse(listing.pet_type || "[]") : []);

  const getPlaceholderEmoji = (types) => {
    if (types.includes("chien")) return "🐕";
    if (types.includes("chat")) return "🐈";
    if (types.includes("oiseau")) return "🐦";
    if (types.includes("poisson")) return "🐟";
    if (types.includes("tortue")) return "🐢";
    if (types.includes("lapin")) return "🐇";
    return "🐾";
  };

  const getPlaceholderImage = (types) => {
    if (types.includes("oiseau")) return "/images/oiseau.jfif";
    if (types.includes("tortue")) return "/images/tortue.jfif";
    if (types.includes("lapin")) return "/images/lapin.jfif";
    // fallback generic image
    return "/images/default.jpg";
  };

  return (
    <div className="group relative bg-white rounded-[32px] border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-500 overflow-hidden">
      <Link href={`/listing/${listing.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
          {photos[0] ? (
            <img
              src={photos[0]}
              alt={listing.listing_title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
            />
          ) : (
            <img
              src={getPlaceholderImage(petTypes)}
              alt="Placeholder"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
          )}
          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-2xl flex items-center gap-1 shadow-sm">
            <Star className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span className="text-xs font-black text-gray-900">{stableRating(listing.id)}</span>
          </div>
        </div>
      </Link>

      <div className="p-6">
        <div className="flex justify-between items-start mb-2">
          <Link href={`/listing/${listing.id}`} className="flex-1">
            <h3 className="font-black text-gray-900 text-lg leading-tight truncate group-hover:text-rose-500 transition-colors">
              {listing.listing_title}
            </h3>
            <p className="text-sm text-gray-600 mt-1 line-clamp-2">{listing.description}</p>
          </Link>
          <div className="text-right shrink-0 ml-4">
            <span className="block text-lg font-black text-gray-900 leading-none">{listing.price} MAD</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">/ nuit</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
          <MapPin className="w-3.5 h-3.5 text-rose-500" />
          <span className="truncate">{listing.localisation || "Inconnu"}</span>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-4 border-t border-gray-50">
          {petTypes.slice(0, 3).map((type) => (
            <span
              key={type}
              className="px-2.5 py-1 bg-rose-50 text-[10px] font-black text-rose-500 uppercase tracking-widest rounded-lg"
            >
              {type}
            </span>
          ))}
          {petTypes.length > 3 && (
            <span className="px-2.5 py-1 bg-gray-50 text-[10px] font-black text-gray-400 uppercase tracking-widest rounded-lg">
              +{petTypes.length - 3}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

ListingCard.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.number.isRequired,
    user_id: PropTypes.number,
    user: PropTypes.object,
    listing_title: PropTypes.string.isRequired,
    description: PropTypes.string,
    localisation: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    photos: PropTypes.array,
    pet_type: PropTypes.oneOfType([PropTypes.array, PropTypes.string]),
  }).isRequired,
};
