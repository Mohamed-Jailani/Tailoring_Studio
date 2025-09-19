import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [mainImage, setMainImage] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const productDoc = await getDoc(doc(db, "products", id));
        if (productDoc.exists()) {
          const data = productDoc.data();
          setProduct(data);

          if (data.variants && data.variants.length > 0) {
            const defaultVariant = data.variants[0];
            setSelectedVariant(defaultVariant);
            setSelectedColor(defaultVariant.color);
            setMainImage(defaultVariant.images[0]);

            // Preload all images
            data.variants.forEach((variant) => {
              variant.images.forEach((url) => {
                const img = new Image();
                img.src = url;
              });
            });
          } else {
            setMainImage(data.mainImage || "/placeholder.jpg");
          }
        } else {
          console.log("No such product!");
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      }
    };

    fetchProduct();
  }, [id]);

  if (!product || !selectedVariant) return <div>Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left: Main image & thumbnails */}
        <div className="md:w-1/2 flex gap-4">
          {/* Thumbnails vertically on the left */}
          <div className="flex flex-col gap-2">
            {selectedVariant.images.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`variant-img-${i}`}
                onClick={() => setMainImage(img)}
                loading="eager"
                className={`w-16 h-16 object-cover border rounded cursor-pointer hover:ring-2 hover:ring-blue-400 transition ${
                  mainImage === img ? "ring-2 ring-blue-500" : ""
                }`}
              />
            ))}
          </div>

          {/* Main Image */}
          <div className="flex-1">
            <img
              src={mainImage}
              alt={product.name}
              className="w-full  object-contain  rounded bg-white"
            />
            <p className="text-sm font-semibold text-gray-700 mt-2">
              {selectedVariant.variantName}
            </p>
          </div>
        </div>

        {/* Right: Product Info */}
        {/* <div className=""> */}
          <div className="md:w-1/2 space-y-4">
            <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
            <p className="text-gray-600">{product.shortDesc}</p>

            {/* Price & Offer */}
            <div className="space-x-2 text-xl">
              <span className="text-red-600 font-bold">
                ₹{parseInt(selectedVariant.price)}
              </span>
              <span className="line-through text-gray-500">
                ₹{selectedVariant.mrp}
              </span>
              <span className="text-green-600 font-semibold">
                ({selectedVariant.offer}% OFF)
              </span>
            </div>

            {/* Color Options */}
            <div className="mt-4 space-y-2">
              <p className="text-sm font-medium text-gray-700">Select Color</p>
              <div className="flex gap-3">
                {[...new Set(product.variants.map((v) => v.color))].map(
                  (color) => (
                    <div key={color} className="relative group">
                      <button
                        onMouseEnter={() => {
                          const firstOfColor = product.variants.find(
                            (v) => v.color === color
                          );
                          setSelectedColor(color);
                          setSelectedVariant(firstOfColor);
                          setMainImage(firstOfColor.images[0]);
                        }}
                        className={`w-8 h-8 rounded-full border-2 transition ${
                          selectedColor === color ? "ring-2 ring-blue-500" : ""
                        }`}
                        style={{ backgroundColor: color.toLowerCase() }}
                      />

                      {/* Tooltip */}
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 text-xs text-white bg-black rounded opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap">
                        {color}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Size Options */}
            <div className="mt-4">
              <p className="text-sm font-medium text-gray-700">Select Size</p>
              <div className="flex gap-2 flex-wrap">
                {product.variants
                  .filter((v) => v.color === selectedColor)
                  .map((v) => (
                    <button
                      key={v.key}
                      onClick={() => {
                        setSelectedVariant(v);
                        setMainImage(v.images[0]);
                      }}
                      className={`px-4 py-1 border rounded-full text-sm ${
                        selectedVariant.key === v.key
                          ? "bg-blue-600 text-white"
                          : "bg-white text-gray-700"
                      }`}
                    >
                      {v.size}
                    </button>
                  ))}
              </div>
            </div>

            {/* Stock Alert */}
            {selectedVariant.stock < 6 && (
              <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-3 rounded-md animate-pulse">
                <p className="text-sm font-medium flex items-center gap-2">
                  🔥{" "}
                  <span className="font-semibold">
                    Only {selectedVariant.stock} left in stock!
                  </span>{" "}
                  Hurry up!
                </p>
              </div>
            )}

            {/* Pincode */}
            <div className="flex gap-2 items-center mt-4">
              <input
                type="text"
                placeholder="Enter Pincode"
                className="border px-3 py-1 rounded w-40"
              />
              <button className="bg-blue-600 text-white px-4 py-1 rounded">
                Check
              </button>
            </div>

            {/* Full Description */}
            <div>
              <h2 className="text-lg font-semibold mt-6">Full Description</h2>
              <p
                className="prose max-w-none text-gray-700"
                dangerouslySetInnerHTML={{ __html: product.fullDesc }}
              />
            </div>
          </div>
        {/* </div> */}
      </div>

      {/* Similar & Recently Viewed Sections */}
      <div className="mt-12">
        <h3 className="text-xl font-semibold mb-3">Similar Products</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Add similar product cards */}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-semibold mb-3">Recently Viewed</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Add recently viewed cards */}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
