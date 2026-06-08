"use client";
import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, ImageIcon, Loader2 } from "lucide-react";
import { uploadToCloudinary } from "../lib/cloudinary";
import PropTypes from "prop-types";

export default function PhotoUpload({ value = [], onChange, max = 6 }) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(async (acceptedFiles) => {
    if (value.length + acceptedFiles.length > max) {
      alert(`Maximum ${max} photos`);
      return;
    }
    setUploading(true);
    try {
      const urls = await Promise.all(acceptedFiles.map(uploadToCloudinary));
      onChange([...value, ...urls]);
    } catch (error) {
      if (error?.message === "Cloudinary config missing") {
        alert("Configuration Cloudinary manquante dans frontend/.env.local (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET).");
      } else {
        alert(`Erreur Cloudinary: ${error?.message || "Upload échoué"}`);
      }
    } finally {
      setUploading(false);
    }
  }, [value, onChange, max]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    disabled: uploading || value.length >= max,
    multiple: true,
  });

  const remove = (url) => onChange(value.filter(v => v !== url));

  return (
    <div className="space-y-3">
      {/* Preview grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {value.map(url => (
            <div key={url} className="relative aspect-video rounded-xl overflow-hidden bg-gray-100 group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => remove(url)}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                aria-label="Supprimer cette photo"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Dropzone */}
      {value.length < max && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
            isDragActive
              ? "border-rose-400 bg-rose-50"
              : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
          } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-2">
            {uploading ? (
              <Loader2 className="w-8 h-8 text-rose-400 animate-spin" />
            ) : (
              <Upload className="w-8 h-8 text-gray-300" />
            )}
            <p className="text-sm font-medium text-gray-600">
              {uploading
                ? "Upload en cours..."
                : isDragActive
                ? "Déposez vos photos ici"
                : "Cliquez ou glissez pour ajouter des photos"
              }
            </p>
            <p className="text-xs text-gray-400">
              JPG, PNG, WEBP · {value.length}/{max} photos
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

PhotoUpload.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
  max: PropTypes.number,
};
