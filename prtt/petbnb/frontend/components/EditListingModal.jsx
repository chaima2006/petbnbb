import React, { useState, useEffect } from "react";

export default function EditListingModal({ isOpen, onClose, listing, onSave }) {
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (listing) {
      setTitle(listing.listing_title || "");
      setPrice(listing.price?.toString() || "");
    }
  }, [listing]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      listing_title: title,
      price: Number(price),
      pet_type: Array.isArray(listing?.pet_type)
        ? listing.pet_type
        : (typeof listing?.pet_type === "string" ? JSON.parse(listing.pet_type || "[]") : []),
      services: Array.isArray(listing?.services)
        ? listing.services
        : (typeof listing?.services === "string" ? JSON.parse(listing.services || "[]") : []),
      photos: Array.isArray(listing?.photos)
        ? listing.photos
        : (typeof listing?.photos === "string" ? JSON.parse(listing.photos || "[]") : []),
    };
    await onSave(payload);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <h2 className="text-xl font-bold mb-4">Modifier l'annonce</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Titre</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Prix</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-rose-500 text-white rounded"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
