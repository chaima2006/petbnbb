"use client";

export const dynamic =
  "force-dynamic";

import {
  useState,
  useEffect,
  Suspense,
} from "react";

import { useSearchParams } from "next/navigation";

import dynamicImport from "next/dynamic";

import {
  MapPin,
  Filter,
  X,
} from "lucide-react";

import Navbar from "../../components/Navbar";

import api from "../../lib/api";

import ListingCard from "../../components/ListingCard";

/* MAP */
const PropertyMap =
  dynamicImport(
    () =>
      import(
        "../../components/Map"
      ),
    {
      ssr: false,
    }
  );

const PET_TYPES = [
  "Chien",
  "Chat",
  "Oiseau",
  "Poisson",
  "Tortue",
  "Lapin",
];

const SPACE_TYPES = [
  "Appartement",
  "Maison",
  "Villa",
  "Studio",
];

function SearchContent() {
  const searchParams =
    useSearchParams();

  const [listings, setListings] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const [showFilters, setShowFilters] =
    useState(false);

  const [
    selectedListing,
    setSelectedListing,
  ] = useState(null);

  const [filters, setFilters] =
    useState({
      location:
        searchParams.get(
          "location"
        ) || "",

      pet_type:
        searchParams.get(
          "pet_type"
        ) || "",

      min_price:
        searchParams.get(
          "min_price"
        ) || "",

      max_price:
        searchParams.get(
          "max_price"
        ) || "",

      space_type:
        searchParams.get(
          "space_type"
        ) || "",

      date_start:
        searchParams.get(
          "date_start"
        ) || "",

      date_end:
        searchParams.get(
          "date_end"
        ) || "",
    });

  /* SEARCH */
  const search = async (
    currentFilters = filters
  ) => {
    setLoading(true);

    try {
      const params =
        Object.fromEntries(
          Object.entries(
            currentFilters
          ).filter(
            ([, value]) =>
              value !== ""
          )
        );

      const { data } =
        await api.get(
          "/api/search",
          {
            params,
          }
        );

      setListings(
        Array.isArray(data)
          ? data
          : []
      );
    } catch (error) {
      console.log(error);

      setListings([]);
    } finally {
      setLoading(false);
    }
  };

  /* INITIAL FETCH */
  useEffect(() => {
    const newFilters = {
      location:
        searchParams.get(
          "location"
        ) || "",

      pet_type:
        searchParams.get(
          "pet_type"
        ) || "",

      min_price:
        searchParams.get(
          "min_price"
        ) || "",

      max_price:
        searchParams.get(
          "max_price"
        ) || "",

      space_type:
        searchParams.get(
          "space_type"
        ) || "",

      date_start:
        searchParams.get(
          "date_start"
        ) || "",

      date_end:
        searchParams.get(
          "date_end"
        ) || "",
    };

    setFilters(newFilters);

    search(newFilters);
  }, []);

  /* RESET */
  const resetFilters = () => {
    const empty = {
      location: "",
      pet_type: "",
      min_price: "",
      max_price: "",
      space_type: "",
      date_start: "",
      date_end: "",
    };

    setFilters(empty);

    search(empty);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* NAVBAR */}
      <div className="sticky top-0 z-[9999]">
        <Navbar />
      </div>

      {/* SEARCH BAR */}
      <div className="sticky top-16 z-30 bg-white border-b border-gray-100 shadow-sm px-4 py-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-3">
          {/* LOCATION */}
          <div className="flex-1 flex items-center gap-2 border border-gray-100 rounded-2xl px-4 py-3 bg-gray-50">
            <MapPin className="w-4 h-4 text-gray-400" />

            <input
              type="text"
              placeholder="Ville, quartier..."
              className="flex-1 bg-transparent outline-none text-sm font-bold text-gray-900"
              value={
                filters.location
              }
              onChange={(e) =>
                setFilters(
                  (prev) => ({
                    ...prev,
                    location:
                      e.target
                        .value,
                  })
                )
              }
              onKeyDown={(e) =>
                e.key ===
                  "Enter" &&
                search()
              }
            />
          </div>

          {/* FILTER BUTTON */}
          <button
            type="button"
            onClick={() =>
              setShowFilters(
                !showFilters
              )
            }
            className="flex items-center justify-center gap-2 border border-gray-100 rounded-2xl px-5 py-3 text-sm font-bold text-gray-600 hover:bg-gray-50 transition"
          >
            <Filter className="w-4 h-4" />

            Filtres
          </button>

          {/* SEARCH BUTTON */}
          <button
            type="button"
            onClick={() =>
              search()
            }
            className="bg-rose-500 hover:bg-rose-600 text-white rounded-2xl px-6 py-3 text-sm font-black uppercase tracking-widest transition"
          >
            Rechercher
          </button>
        </div>

        {/* FILTERS */}
        {showFilters && (
          <div className="max-w-6xl mx-auto mt-4 p-6 border border-gray-100 rounded-[32px] bg-white shadow-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              [
                "pet_type",
                "Type d'animal",
                "select",
                PET_TYPES,
              ],

              [
                "space_type",
                "Type d'espace",
                "select",
                SPACE_TYPES,
              ],

              [
                "min_price",
                "Prix min",
                "number",
              ],

              [
                "max_price",
                "Prix max",
                "number",
              ],

              [
                "date_start",
                "Arrivée",
                "date",
              ],

              [
                "date_end",
                "Départ",
                "date",
              ],
            ].map(
              ([
                key,
                label,
                type,
                options,
              ]) => (
                <div key={key}>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 block">
                    {label}
                  </label>

                  {type ===
                  "select" ? (
                    <select
                      className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={
                        filters[key]
                      }
                      onChange={(e) =>
                        setFilters(
                          (
                            prev
                          ) => ({
                            ...prev,
                            [key]:
                              e
                                .target
                                .value,
                          })
                        )
                      }
                    >
                      <option value="">
                        Tous
                      </option>

                      {options.map(
                        (
                          option
                        ) => (
                          <option
                            key={
                              option
                            }
                            value={
                              option
                            }
                          >
                            {
                              option
                            }
                          </option>
                        )
                      )}
                    </select>
                  ) : (
                    <input
                      type={type}
                      className="w-full border border-gray-100 bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold outline-none"
                      value={
                        filters[key]
                      }
                      onChange={(e) =>
                        setFilters(
                          (
                            prev
                          ) => ({
                            ...prev,
                            [key]:
                              e
                                .target
                                .value,
                          })
                        )
                      }
                    />
                  )}
                </div>
              )
            )}

            {/* RESET */}
            <div className="col-span-full flex justify-end">
              <button
                type="button"
                onClick={
                  resetFilters
                }
                className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest hover:text-rose-500 transition"
              >
                <X className="w-4 h-4" />

                Réinitialiser
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* RESULTS */}
        <p className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-6">
          {loading
            ? "Recherche en cours..."
            : `${listings.length} hébergement${
                listings.length > 1
                  ? "s"
                  : ""
              } trouvé${
                listings.length > 1
                  ? "s"
                  : ""
              }`}
        </p>

        {/* MAP */}
        <div className="h-[500px] rounded-[32px] border border-gray-100 shadow-sm mb-10">
          <PropertyMap
            listings={listings}
            selectedListing={selectedListing}
          />
        </div>

        {/* EMPTY */}
        {listings.length ===
          0 && !loading ? (
          <div className="text-center py-24 bg-white rounded-[40px] border border-gray-100 shadow-sm">
            <p className="text-6xl mb-6">
              🔍
            </p>

            <p className="text-xl font-black text-gray-900">
              Aucun hébergement
            </p>

            <p className="text-sm font-medium text-gray-400 mt-2">
              Essayez d'autres
              filtres ou une autre
              ville.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {listings.map(
              (listing) => (
                <div
                  key={listing.id}
                  onMouseEnter={() =>
                    setSelectedListing(
                      listing
                    )
                  }
                  className="text-left"
                >
                  <ListingCard
                    listing={
                      listing
                    }
                  />
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}