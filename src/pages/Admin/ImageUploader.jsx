import React, { useState, useEffect } from "react";
import { X } from "lucide-react";

const ImageUploader = ({ maxImages = 5, initialImages = [], onImagesChange }) => {
  const [allFiles, setAllFiles] = useState([]); // Can be Files or URLs

  useEffect(() => {
    // Load pre-existing images from DB on mount (only strings allowed)
    if (initialImages.length > 0) {
      setAllFiles(initialImages);
    }
  }, [initialImages]);

  const handleImageChange = (e) => {
    const selected = Array.from(e.target.files);
    const combined = [...allFiles, ...selected].slice(0, maxImages);
    setAllFiles(combined);
    onImagesChange(combined);
  };

  const handleRemove = (index) => {
    const updated = [...allFiles];
    updated.splice(index, 1);
    setAllFiles(updated);
    onImagesChange(updated);
  };

  const getPreviewUrl = (img) => {
    if (typeof img === "string") return img; // Firebase URL
    return URL.createObjectURL(img); // File object
  };

  return (
    <div className="space-y-2">
      <input
        type="file"
        accept="image/*"
        multiple
        onChange={handleImageChange}
        className="w-full"
      />

      {allFiles.length > 0 && (
        <>
          <p className="text-sm text-gray-600">
            Selected {allFiles.length} of {maxImages} images
          </p>
          <div className="grid grid-cols-3 gap-2">
            {allFiles.map((img, index) => (
              <div key={index} className="relative group">
                <img
                  src={getPreviewUrl(img)}
                  alt={`Preview ${index}`}
                  className="h-24 w-full object-cover rounded border"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/100x100?text=Error";
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="absolute top-1 right-1 bg-white rounded-full p-1 shadow hover:bg-red-500 group-hover:opacity-100 opacity-80 transition"
                >
                  <X size={16} className="text-red-500 group-hover:text-white" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ImageUploader;
