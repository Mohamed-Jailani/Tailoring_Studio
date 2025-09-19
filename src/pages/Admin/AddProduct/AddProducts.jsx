import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../../firebase";
import StepOne from "./StepOne";
import StepTwo from "./StepTwo";
import StepThree from "./StepThree";

const MultiStepAddProduct = () => {
  const { id } = useParams();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    shortDesc: "",
    category: null,
    subcategory: null,
    innerCategory: null,
    sizes: [],
    colors: [],
    variants: [], // includes images, stock, etc.
    fullDesc: "",
    mainImage: "",
    allImages: [],
    isTrending: false,
  });

  const getLabelById = async (collectionName, id) => {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data().name : "";
  };

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const product = docSnap.data();

          const categoryLabel = product.categoryId
            ? await getLabelById("categories", product.categoryId)
            : "";
          const subcategoryLabel = product.subcategoryId
            ? await getLabelById("subcategories", product.subcategoryId)
            : "";
          const innerCategoryLabel = product.innerCategoryId
            ? await getLabelById("innerCategories", product.innerCategoryId)
            : "";

          setFormData({
            id: docSnap.id,
            name: product.name || "",
            shortDesc: product.shortDesc || "",
            category: product.categoryId
              ? { value: product.categoryId, label: categoryLabel }
              : null,
            subcategory: product.subcategoryId
              ? { value: product.subcategoryId, label: subcategoryLabel }
              : null,
            innerCategory: product.innerCategoryId
              ? {
                  value: product.innerCategoryId,
                  label: innerCategoryLabel,
                }
              : null,
            sizes: (product.sizes || []).map((v) => ({ value: v, label: v })),
            colors: (product.colors || []).map((v) => ({ value: v, label: v })),
            variants: product.variants || [], // ✅ includes stock and images
            fullDesc: product.fullDesc || "",
            mainImage: product.mainImage || "",
            allImages: product.images || [],
            isTrending: product.isTrending || false,
          });
        }
      } catch (error) {
        console.error("Failed to fetch product for editing", error);
      }
      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const updateFormData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  console.log("Form Data:", formData);
  

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-gray-600">
        Loading product data...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded shadow">
      {step === 1 && (
        <StepOne data={formData} updateData={updateFormData} onNext={nextStep} />
      )}
      {step === 2 && (
        <StepTwo
          data={formData}
          updateData={updateFormData}
          onNext={nextStep}
          onPrev={prevStep}
        />
      )}
      {step === 3 && (
        <StepThree data={formData} updateData={updateFormData} onPrev={prevStep} />
      )}
    </div>
  );
};

export default MultiStepAddProduct;
