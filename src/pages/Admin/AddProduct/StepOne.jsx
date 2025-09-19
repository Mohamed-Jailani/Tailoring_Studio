import React, { useEffect, useState } from "react";
import Select from "react-select";
import CreatableSelect from "react-select/creatable";
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "../../../firebase";
import { toast } from "react-toastify";

const StepOne = ({ data, updateData, onNext }) => {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [innerCategories, setInnerCategories] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const catSnap = await getDocs(collection(db, "categories"));
      setCategories(
        catSnap.docs.map((doc) => ({ value: doc.id, label: doc.data().name }))
      );

      const subSnap = await getDocs(collection(db, "subcategories"));
      setSubcategories(
        subSnap.docs.map((doc) => ({
          value: doc.id,
          label: doc.data().name,
          categoryId: doc.data().categoryId,
        }))
      );

      const innerSnap = await getDocs(collection(db, "innerCategories"));
      setInnerCategories(
        innerSnap.docs.map((doc) => ({
          value: doc.id,
          label: doc.data().name,
          subcategoryId: doc.data().subcategoryId,
        }))
      );

      const sizeSnap = await getDocs(collection(db, "sizes"));
      setSizes(
        sizeSnap.docs.map((doc) => ({
          value: doc.data().value,
          label: doc.data().value,
        }))
      );

      const colorSnap = await getDocs(collection(db, "colors"));
      setColors(
        colorSnap.docs.map((doc) => ({
          value: doc.data().name,
          label: doc.data().name,
          hex: doc.data().hex || "#000000",
        }))
      );
    };

    fetchData();
  }, []);

  const handleChange = (field, value) => {
    updateData({ [field]: value });
  };

  const handleColorCreate = async (inputValue) => {
    const name = inputValue.trim();
    const dummy = document.createElement("div");
    dummy.style.color = name;
    document.body.appendChild(dummy);
    const computed = getComputedStyle(dummy).color;
    document.body.removeChild(dummy);

    const rgb = computed.match(/\d+/g);
    if (!rgb || rgb.length < 3) {
      toast.error("Invalid color name.");
      return;
    }

    const hex = "#" + rgb.map((x) => parseInt(x).toString(16).padStart(2, "0")).join("");

    const newColor = { value: name, label: name, hex };

    try {
      await addDoc(collection(db, "colors"), { name, hex });
      setColors((prev) => [...prev, newColor]);
      handleChange("colors", [...(data.colors || []), newColor]);
      toast.success("Color added!");
    } catch (err) {
      toast.error("Failed to save color.");
    }
  };

  const handleSizeCreate = async (inputValue) => {
    const value = inputValue.trim();
    const newSize = { value, label: value };

    try {
      await addDoc(collection(db, "sizes"), { value });
      setSizes((prev) => [...prev, newSize]);
      handleChange("sizes", [...(data.sizes || []), newSize]);
      toast.success("Size added!");
    } catch (err) {
      toast.error("Failed to save size.");
    }
  };

  const isFormValid =
    data.name?.trim() &&
    data.shortDesc?.trim() && // Ensures the short description is not empty
    data.category &&
    data.subcategory &&
    data.innerCategory &&
    data.sizes.length > 0 &&
    data.colors.length > 0;

  const selectStyles = {
    input: (base) => ({
      ...base,
      color: "black",
    }),
    menu: (base) => ({
      ...base,
      zIndex: 9999,
    }),
    menuList: (base) => ({
      ...base,
      maxHeight: 110,
      overflowY: "auto",
    }),
  };

  console.log(data);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Step 1: Product Info</h2>
      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> */}
        <div>
          <label className="block mb-1 font-medium">Product Name</label>
          <input
            type="text"
            placeholder="Product Name"
            value={data.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="border p-2 rounded w-full"
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Short Description</label>
          <textarea
            placeholder="Short description of the product"
            value={data.shortDesc}
            onChange={(e) => handleChange("shortDesc", e.target.value)}
            className="border p-2 rounded w-full"
            rows={3}
          />
        </div>
      {/* </div> */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block mb-1 font-medium">Category</label>
          <Select
            options={categories}
            value={data.category}
            onChange={(val) => handleChange("category", val)}
            placeholder="Select Category"
            styles={selectStyles}
            isSearchable={true}
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Subcategory</label>
          <Select
            options={subcategories.filter(
              (s) => s.categoryId === data.category?.value
            )}
            value={data.subcategory}
            onChange={(val) => handleChange("subcategory", val)}
            placeholder="Select Subcategory"
            isDisabled={!data.category}
            styles={selectStyles}
            isSearchable={true}
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Inner Category</label>
          <Select
            options={innerCategories.filter(
              (i) => i.subcategoryId === data.subcategory?.value
            )}
            value={data.innerCategory}
            onChange={(val) => handleChange("innerCategory", val)}
            placeholder="Select Inner Category"
            isDisabled={!data.subcategory}
            styles={selectStyles}
            isSearchable={true}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block mb-1 font-medium">Sizes</label>
          <CreatableSelect
            isMulti
            options={sizes}
            value={data.sizes}
            onChange={(val) => handleChange("sizes", val)}
            onCreateOption={handleSizeCreate}
            placeholder="Select or create sizes"
            styles={selectStyles}
            isSearchable={true}
          />
        </div>
        <div>
          <label className="block mb-1 font-medium">Colors</label>
          <CreatableSelect
            isMulti
            options={colors}
            value={data.colors}
            onChange={(val) => handleChange("colors", val)}
            onCreateOption={handleColorCreate}
            placeholder="Select or create colors"
            styles={selectStyles}
            isSearchable={true}
            formatOptionLabel={(option) => (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    backgroundColor: option.hex || "#000000",
                    border: "1px solid #ccc",
                  }}
                />
                {option.label}
              </div>
            )}
          />
        </div>
      </div>
      <button
        onClick={onNext}
        className={`px-6 py-2 rounded text-white ${
          isFormValid
            ? "bg-blue-600 hover:bg-blue-700"
            : "bg-gray-400 cursor-not-allowed"
        }`}
        disabled={!isFormValid}
      >
        Next
      </button>
    </div>
  );
};

export default StepOne;
