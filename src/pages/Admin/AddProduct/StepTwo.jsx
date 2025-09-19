import React, { useEffect, useState } from "react";
import ImageUploader from "../ImageUploader";

const StepTwo = ({ data, updateData, onNext, onPrev }) => {
  const [variantTable, setVariantTable] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [activeVariantKey, setActiveVariantKey] = useState(null);
  const [tempImages, setTempImages] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    if (!data.variants || data.variants.length === 0) {
      const combinations = [];
      data.sizes.forEach((size) => {
        data.colors.forEach((color) => {
          const key = `${size.value}_${color.value}`;
          combinations.push({
            key,
            size: size.label,
            color: color.label,
            variantName: `${size.label} - ${color.label}`,
            images: [],
            stock: 0,
            mrp: 0,
            offer: 0,
            price: 0,
          });
        });
      });
      setVariantTable(combinations);
      updateData({ variants: combinations });
    } else {
      setVariantTable(data.variants);
    }
  }, [data]);

  const handleChange = (key, field, value) => {
    const updated = variantTable.map((item) => {
      if (item.key === key) {
        const updatedItem = { ...item, [field]: value };
        if (field === "mrp" || field === "offer") {
          const mrp = parseFloat(updatedItem.mrp);
          const offer = parseFloat(updatedItem.offer);
          if (!isNaN(mrp) && !isNaN(offer)) {
            const discount = (offer / 100) * mrp;
            updatedItem.price = mrp - discount;
          }
        }
        return updatedItem;
      }
      return item;
    });

    setVariantTable(updated);
    updateData({ variants: updated });

    // Update main fields from first variant
    const first = updated[0];
    if (first) {
      updateData({
        mainMrp: first.mrp,
        mainOffer: first.offer,
        mainPrice: first.price,
        mainImage: first.images?.[0] || null,
      });
    }
  };

  const openModal = (key) => {
    setActiveVariantKey(key);
    const variant = variantTable.find((v) => v.key === key);
    setTempImages(variant?.images || []);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setTempImages([]);
    setActiveVariantKey(null);
  };

  const saveImages = () => {
    const updated = variantTable.map((item) =>
      item.key === activeVariantKey ? { ...item, images: tempImages } : item
    );
    setVariantTable(updated);
    updateData({ variants: updated });

    // Update main image if this is the first variant
    if (updated[0].key === activeVariantKey) {
      updateData({ mainImage: tempImages?.[0] || null });
    }

    closeModal();
  };

  const allVariantsValid = variantTable.every(
    (variant) =>
      variant.images && variant.images.length > 0 &&
      variant.stock >= 0 &&
      !isNaN(variant.mrp) &&
      !isNaN(variant.offer) &&
      !isNaN(variant.price)
  );

  const paginatedVariants = variantTable.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(variantTable.length / itemsPerPage);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Step 2: Upload Images for Variants</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border text-sm">
          <thead>
            <tr className="bg-gray-200 text-center">
              <th className="p-2 border">Size</th>
              <th className="p-2 border">Color</th>
              <th className="p-2 border no-wrap">Variant Name</th>
              <th className="p-2 border">Stock</th>
              <th className="p-2 border">MRP</th>
              <th className="p-2 border">Offer %</th>
              <th className="p-2 border">Selling Price</th>
              <th className="p-2 border">Images</th>
            </tr>
          </thead>
          <tbody>
            {paginatedVariants.map((variant) => (
              <tr key={variant.key} className="text-center">
                <td className="border p-2 font-medium">{variant.size}</td>
                <td className="border p-2 font-medium">{variant.color}</td>
                <td className="border p-2">
                  <input
                    type="text"
                    value={variant.variantName}
                    onChange={(e) =>
                      handleChange(variant.key, "variantName", e.target.value)
                    }
                    className="border px-2 py-1 rounded w-full"
                  />
                </td>
                <td className="border p-2">
                  <input
                    type="number"
                    min="0"
                    value={variant.stock}
                    onChange={(e) =>
                      handleChange(
                        variant.key,
                        "stock",
                        Math.max(0, parseInt(e.target.value, 10) || "")
                      )
                    }
                    className="border px-2 py-1 rounded w-20 text-center"
                  />
                </td>
                <td className="border p-2">
                  <input
                    type="number"
                    min="0"
                    value={variant.mrp}
                    onChange={(e) =>
                      handleChange(variant.key, "mrp", parseFloat(e.target.value) || "")
                    }
                    className="border px-2 py-1 rounded w-24 text-center"
                  />
                </td>
                <td className="border p-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={variant.offer}
                    onChange={(e) =>
                      handleChange(variant.key, "offer", parseFloat(e.target.value) || "")
                    }
                    className="border px-2 py-1 rounded w-20 text-center"
                  />
                </td>
                <td className="border p-2 bg-gray-100">
                  <input
                    type="number"
                    readOnly
                    value={variant.price}
                    className="border px-2 py-1 rounded w-24 text-center bg-gray-100"
                  />
                </td>
                <td className="border p-2">
                  <button
                    onClick={() => openModal(variant.key)}
                    className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700"
                  >
                    {variant.images.length > 0 ? "Edit Images" : "Upload Images"}
                  </button>
                  {variant.images.length > 0 && (
                    <div className="flex gap-1 justify-center mt-2">
                      {variant.images.slice(0, 3).map((img, idx) => (
                        <img
                          key={idx}
                          src={typeof img === "string" ? img : URL.createObjectURL(img)}
                          alt="variant"
                          className="w-10 h-10 object-cover rounded border"
                        />
                      ))}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center gap-4 mt-4">
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="px-4 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span className="px-4 py-1">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-4 py-1 bg-gray-300 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-full max-w-lg relative">
            <h3 className="text-lg font-semibold mb-4">Upload Images (Max 5)</h3>
            <ImageUploader
              maxImages={5}
              initialImages={tempImages}
              onImagesChange={(files) => setTempImages(files)}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={closeModal} className="px-4 py-2 bg-gray-300 rounded">
                Cancel
              </button>
              <button
                onClick={saveImages}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Save Images
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-6">
        <button
          onClick={onPrev}
          className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
        >
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={!allVariantsValid}
          className={`px-6 py-2 rounded text-white ${
            allVariantsValid ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default StepTwo;
