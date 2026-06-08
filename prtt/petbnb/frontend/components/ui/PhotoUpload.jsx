"use client";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2, ImagePlus } from "lucide-react";
import { uploadToCloudinary } from "../../lib/cloudinary";
import PropTypes from "prop-types";

export default function PhotoUpload({ value = [], onChange, maxFiles = 5, folder = "petbnb/listings" }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const onDrop = useCallback(async (acceptedFiles) => {
    if (value.length + acceptedFiles.length > maxFiles) {
      setError(`Maximum ${maxFiles} photos.`);
      return;
    }
    setUploading(true);
    setError("");
    try {
      const urls = await Promise.all(
        acceptedFiles.map(f => uploadToCloudinary(f, folder))
      );
      onChange([...value, ...urls]);
    } catch {
      setError("Erreur lors de l'upload. Vérifiez votre configuration Cloudinary.");
    } finally {
      setUploading(false);
    }
  }, [value, onChange, maxFiles, folder]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxFiles: maxFiles - value.length,
    disabled: uploading || value.length >= maxFiles,
  });

  const remove = (url) => onChange(value.filter(u => u !== url));

  return (
    <div className="space-y-3">
      {/* Dropzone */}
      {value.length < maxFiles && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
            isDragActive ? "border-rose-400 bg-rose-50" : "border-gray-200 hover:border-gray-300 bg-gray-50"
          } ${uploading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
              <p className="text-sm">Upload en cours...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <ImagePlus className="w-8 h-8" />
              <p className="text-sm font-medium">{isDragActive ? "Déposez ici" : "Cliquez ou déposez vos photos"}</p>
              <p className="text-xs">JPG, PNG, WEBP · Max {maxFiles} photos</p>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      {/* Preview grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {value.map((url, i) => (
            <div key={url} className="relative aspect-square rounded-xl overflow-hidden group">
              <img src={url} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => remove(url)}
                className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Supprimer cette photo"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1.5 left-1.5 text-xs bg-black/60 text-white px-1.5 py-0.5 rounded-md">
                  Principale
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

PhotoUpload.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string),
  onChange: PropTypes.func.isRequired,
  maxFiles: PropTypes.number,
  folder: PropTypes.string,
};
