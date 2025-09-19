import React, { useState, useEffect, useRef } from "react";
import { collection, addDoc, setDoc, doc, serverTimestamp } from "firebase/firestore";
import { db, storage } from "../../../firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const StepThree = ({ data, updateData, onPrev }) => {
  const [loading, setLoading] = useState(false);
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);
  const navigate = useNavigate();

  // 🟡 Spec state + editor ref
  const [specLabel, setSpecLabel] = useState("");
  const [specValue, setSpecValue] = useState("");
  const [specs, setSpecs] = useState([]);
  const quillRef = useRef(null);

  useEffect(() => {
    if (data.mainImage && typeof data.mainImage === "string") {
      setMainImagePreview(data.mainImage);
    }
  }, [data.mainImage]);

  const handleChange = (field, value) => {
    updateData({ [field]: value });
  };

  const uploadAllImages = async () => {
    const uploadedVariants = await Promise.all(
      data.variants.map(async (variant) => {
        const uploaded = await Promise.all(
          variant.images.map(async (file) => {
            if (typeof file === "string") return file;
            const fileRef = ref(
              storage,
              `product-images/${Date.now()}_${file.name || "img.jpg"}`
            );
            await uploadBytes(fileRef, file);
            return await getDownloadURL(fileRef);
          })
        );
        return { ...variant, images: uploaded };
      })
    );
    return uploadedVariants;
  };

  const uploadMainImage = async () => {
    if (!mainImageFile) return data.mainImage || null;
    const fileRef = ref(
      storage,
      `product-main/${Date.now()}_${mainImageFile.name || "main.jpg"}`
    );
    await uploadBytes(fileRef, mainImageFile);
    return await getDownloadURL(fileRef);
  };

  const handleSubmit = async () => {
    if (
      !data.fullDesc ||
      data.variants.length === 0 ||
      (!data.mainImage && !mainImageFile)
    ) {
      toast.error("Please complete all fields and add a main image");
      return;
    }

    setLoading(true);
    try {
      const uploadedVariants = await uploadAllImages();
      const mainImageURL = await uploadMainImage();

      const payload = {
        name: data.name,
        shortDesc: data.shortDesc,
        categoryId: data.category?.value,
        subcategoryId: data.subcategory?.value,
        innerCategoryId: data.innerCategory?.value,
        sizes: data.sizes.map((s) => s.value),
        colors: data.colors.map((c) => c.value),
        variants: uploadedVariants,
        mainImage: mainImageURL,
        fullDesc: data.fullDesc,
        isTrending: data.isTrending || false,
      };

      if (data.id) {
        await setDoc(doc(db, "products", data.id), {
          ...payload,
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } else {
        await addDoc(collection(db, "products"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      toast.success(data.id ? "Product updated successfully!" : "Product added successfully!");
      navigate("/admin/all-products");
    } catch (error) {
      console.error("Error saving product:", error);
      toast.error("Failed to save product");
    }
    setLoading(false);
  };

  const handleMainImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMainImageFile(file);
      setMainImagePreview(URL.createObjectURL(file));
    }
  };

  // 🟡 Spec handlers
  const addSpecification = () => {
    if (!specLabel || !specValue) return;
    setSpecs([...specs, { label: specLabel, value: specValue }]);
    setSpecLabel("");
    setSpecValue("");
  };

  const insertSpecsToEditor = () => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return;

    const html = `
      <div style="display: grid; grid-template-rows: 1fr 1fr; gap: 16px;">
        ${specs
          .map((s) => `<div><strong>${s.label}</strong><br/>${s.value}</div>`)
          .join("")}
      </div>
    `;
    const index = quill.getSelection()?.index || 0;
    quill.clipboard.dangerouslyPasteHTML(index, html);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Step 3: Product Description</h2>

      {/* 🔶 SPEC BUILDER UI */}
      <div className="space-y-4 border p-4 rounded bg-gray-50">
        <h3 className="text-lg font-semibold">Specifications</h3>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="Label (e.g. Fabric)"
            value={specLabel}
            onChange={(e) => setSpecLabel(e.target.value)}
            className="border px-2 py-1 rounded w-1/2"
          />
          <input
            type="text"
            placeholder="Value (e.g. Cotton)"
            value={specValue}
            onChange={(e) => setSpecValue(e.target.value)}
            className="border px-2 py-1 rounded w-1/2"
          />
          <button
            onClick={addSpecification}
            className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700"
          >
            Add
          </button>
        </div>

        {specs.length > 0 && (
          <div className="grid grid-cols-2 gap-4 mt-2">
            {specs.map((spec, i) => (
              <div key={i} className="bg-white p-2 rounded border">
                <strong>{spec.label}</strong>
                <p>{spec.value}</p>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={insertSpecsToEditor}
          className="mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Insert Specs to Description
        </button>
      </div>

      <div>
        <label className="block font-medium mb-1">Full Description</label>
        <ReactQuill
          ref={quillRef}
          value={data.fullDesc}
          onChange={(value) => handleChange("fullDesc", value)}
          theme="snow"
          className="bg-white"
        />
      </div>

      <div>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={data.isTrending || false}
            onChange={(e) => handleChange("isTrending", e.target.checked)}
            className="accent-teal-600"
          />
          <span className="font-medium text-gray-700">Mark as Trending</span>
        </label>
      </div>

      <div>
        <label className="block mb-1 font-medium">Main Product Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleMainImageChange}
          className="w-full"
        />
        {mainImagePreview && (
          <img
            src={mainImagePreview}
            alt="Main Preview"
            className="mt-2 h-32 w-auto object-cover rounded border"
          />
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={onPrev}
          className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600"
        >
          Previous
        </button>
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`px-6 py-2 rounded text-white ${
            loading ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Submitting..." : data.id ? "Update Product" : "Add Product"}
        </button>
      </div>
    </div>
  );
};

export default StepThree;
