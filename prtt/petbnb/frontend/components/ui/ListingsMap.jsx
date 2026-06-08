"use client";
import { useEffect, useRef } from "react";
import PropTypes from "prop-types";

// Leaflet doit être importé côté client uniquement (no SSR)
export default function ListingsMap({ listings = [], center = [33.9716, -6.8498], zoom = 6 }) {
  const mapRef = useRef(null);
  const instanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    // Dynamic import pour éviter SSR error
    let L;
    let map;

    const init = async () => {
      L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");

      // Fix default icon path issue with webpack
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapRef.current || instanceRef.current) return;

      map = L.map(mapRef.current).setView(center, zoom);
      instanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      // Custom icon
      const customIcon = L.divIcon({
        className: "",
        html: `<div style="background:#f43f5e;color:white;border-radius:50% 50% 50% 0;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.3);transform:rotate(-45deg)"><span style="transform:rotate(45deg)">🐾</span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      // Add markers
      listings.forEach(listing => {
        if (!listing.lat || !listing.lng) return;
        const marker = L.marker([listing.lat, listing.lng], { icon: customIcon })
          .addTo(map)
          .bindPopup(`
            <div style="min-width:160px">
              <p style="font-weight:600;margin:0 0 4px">${listing.listing_title}</p>
              <p style="color:#6b7280;font-size:12px;margin:0 0 6px">${listing.localisation}</p>
              <p style="font-weight:700;color:#f43f5e;margin:0">${listing.price} $ / nuit</p>
              <a href="/listing/${listing.id}" style="display:block;margin-top:8px;text-align:center;background:#f43f5e;color:white;padding:4px 8px;border-radius:8px;font-size:12px;text-decoration:none">Voir</a>
            </div>
          `);
        markersRef.current.push(marker);
      });
    };

    init();

    return () => {
      if (instanceRef.current) {
        instanceRef.current.remove();
        instanceRef.current = null;
      }
    };
  }, []);

  // Update markers when listings change
  useEffect(() => {
    if (!instanceRef.current) return;
    // Will be handled by full re-render if needed
  }, [listings]);

  return (
    <div
      ref={mapRef}
      style={{ height: "100%", width: "100%", borderRadius: "1rem" }}
    />
  );
}

ListingsMap.propTypes = {
  listings: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.number,
    listing_title: PropTypes.string,
    localisation: PropTypes.string,
    price: PropTypes.number,
    lat: PropTypes.number,
    lng: PropTypes.number,
  })),
  center: PropTypes.arrayOf(PropTypes.number),
  zoom: PropTypes.number,
};
