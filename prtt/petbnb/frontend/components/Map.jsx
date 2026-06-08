/* eslint-disable react/prop-types */
"use client";

import {
  useEffect,
  useMemo,
} from "react";

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import { MapPin } from "lucide-react";

import "leaflet/dist/leaflet.css";

/* FIX LEAFLET ICON */
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* PRICE MARKER */
const createPriceIcon = (price) =>
  L.divIcon({
    className: "custom-marker",

    html: `
      <div
        style="
          background:white;
          padding:6px 12px;
          border-radius:999px;
          border:1px solid #e5e7eb;
          font-weight:900;
          font-size:12px;
          color:#111827;
          box-shadow:0 4px 12px rgba(0,0,0,0.15);
          white-space:nowrap;
        "
      >
        ${price} MAD
      </div>
    `,

    iconSize: [90, 34],
    iconAnchor: [45, 17],
  });

/* MAP CONTROLLER */
function MapController({
  listings,
  selectedListing,
}) {
  const map = useMap();

  /* SHOW ALL LISTINGS */
  useEffect(() => {
    if (listings.length === 0)
      return;

    const bounds = L.latLngBounds(
      listings.map(
        (listing) => listing.position
      )
    );

    map.fitBounds(bounds, {
      padding: [70, 70],
      maxZoom: 12,
    });
  }, [listings, map]);

  /* FOCUS CARD */
  useEffect(() => {
    if (
      !selectedListing?.lat ||
      !selectedListing?.lng
    )
      return;

    map.flyTo(
      [
        Number(selectedListing.lat),
        Number(selectedListing.lng),
      ],
      13,
      {
        duration: 1.2,
      }
    );
  }, [selectedListing, map]);

  return null;
}

export default function PropertyMap({
  listings = [],
  selectedListing,
}) {
  /* VALID MOROCCO COORDS */
  const validListings = useMemo(() => {
    return listings
      .filter((item) => {
        const lat = Number(item.lat);
        const lng = Number(item.lng);

        return (
          !Number.isNaN(lat) &&
          !Number.isNaN(lng) &&
          lat >= 20 &&
          lat <= 37 &&
          lng >= -18 &&
          lng <= -1
        );
      })
      .map((item, index) => ({
        ...item,

        /* SMALL OFFSET */
        position: [
          Number(item.lat) +
            index * 0.00015,

          Number(item.lng) +
            index * 0.00015,
        ],
      }));
  }, [listings]);

  return (
    <div className="w-full h-full">
      <MapContainer
        center={[31.7917, -7.0926]}
        zoom={6}
        minZoom={5}
        maxZoom={18}
        scrollWheelZoom={true}
        dragging={true}
        touchZoom={true}
        doubleClickZoom={true}
        zoomControl={true}
        attributionControl={false}
        style={{
          width: "100%",
          height: "100%",
          zIndex: 0,
          cursor: "grab",
        }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          listings={validListings}
          selectedListing={
            selectedListing
          }
        />

        {validListings.map(
          (listing) => (
            <Marker
              key={listing.id}
              position={
                listing.position
              }
              icon={createPriceIcon(
                listing.price
              )}
            >
              <Popup>
                <div className="min-w-[180px]">
                  <p className="font-black text-sm text-gray-900 mb-1">
                    {
                      listing.listing_title
                    }
                  </p>

                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                    <MapPin className="w-3 h-3 text-rose-500" />

                    {
                      listing.localisation
                    }
                  </div>

                  <p className="font-black text-rose-500">
                    {
                      listing.price
                    }{" "}
                    MAD / nuit
                  </p>
                </div>
              </Popup>
            </Marker>
          )
        )}
      </MapContainer>
    </div>
  );
}