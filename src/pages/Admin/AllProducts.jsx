// AllProducts.jsx
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../../firebase";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AllProducts = () => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [showTrendingOnly, setShowTrendingOnly] = useState(false); // Trending filter state
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const snap = await getDocs(collection(db, "products"));
      const productList = await Promise.all(
        snap.docs.map(async (docSnap) => {
          const product = docSnap.data();
          let categoryName = "";
          let subcategoryName = "";
          let innerCategoryName = "";

          try {
            if (product.categoryId) {
              const catDoc = await getDoc(
                doc(db, "categories", product.categoryId)
              );
              categoryName = catDoc.exists() ? catDoc.data().name : "";
            }
            if (product.subcategoryId) {
              const subDoc = await getDoc(
                doc(db, "subcategories", product.subcategoryId)
              );
              subcategoryName = subDoc.exists() ? subDoc.data().name : "";
            }
            if (product.innerCategoryId) {
              const innerDoc = await getDoc(
                doc(db, "innerCategories", product.innerCategoryId)
              );
              innerCategoryName = innerDoc.exists() ? innerDoc.data().name : "";
            }
          } catch (err) {
            console.error("Error fetching category info:", err);
          }

          return {
            id: docSnap.id,
            ...product,
            categoryName,
            subcategoryName,
            innerCategoryName,
          };
        })
      );

      // Sort by createdAt (newest first)
      const sorted = productList.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA; // Newest first
      });

      setProducts(sorted);
      setFiltered(sorted);
    };

    const fetchCategories = async () => {
      const snap = await getDocs(collection(db, "categories"));
      setCategories(
        snap.docs.map((doc) => ({ id: doc.id, name: doc.data().name }))
      );
    };

    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    let temp = [...products];

    if (searchQuery) {
      temp = temp.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory) {
      temp = temp.filter((p) => p.categoryId === selectedCategory);
    }

    if (showTrendingOnly) {
      temp = temp.filter((p) => p.isTrending === true); // Filter by trending products
    }

    setFiltered(temp);
  }, [searchQuery, selectedCategory, products, showTrendingOnly]);

  const confirmDelete = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      await deleteDoc(doc(db, "products", productToDelete.id));
      setProducts(products.filter((p) => p.id !== productToDelete.id));
      setShowDeleteModal(false);
      setProductToDelete(null);
      toast.success("Product deleted successfully");
    } catch (err) {
      console.error("Error deleting product:", err);
      toast.error("Failed to delete product");
    }
  };

  console.log("Products:", products);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">All Products</h2>

      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by product name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border px-3 py-2 rounded w-full md:w-1/2"
        />

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border px-3 py-2 rounded w-full md:w-1/3"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* Trending filter checkbox */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showTrendingOnly}
            onChange={(e) => setShowTrendingOnly(e.target.checked)}
            id="trendingFilter"
          />
          <label htmlFor="trendingFilter" className="text-sm">
            Show Trending Only
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((product) => (
          <div
            key={product.id}
            className="border p-4 rounded shadow bg-white relative"
          >
            {product.isTrending && (
              <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
                🔥 Trending
              </span>
            )}
            <img
              src={product.mainImage}
              alt={product.name}
              className="w-full h-40 object-cover rounded mb-2"
            />
            <h3 className="text-lg font-semibold">{product.name}</h3>
            <p className="text-sm text-gray-600">
              ₹
              {product.price ??
                (product.variants && product.variants.length > 0
                  ? Math.min(...product.variants.map((v) => v.price || 0))
                  : "N/A")}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {product.categoryName} / {product.subcategoryName} /{" "}
              {product.innerCategoryName}
            </p>
            <div className="flex justify-between mt-4 gap-2">
              <button
                onClick={() => navigate(`/admin/add-products/${product.id}`)}
                className="bg-blue-500 text-white px-3 py-1 text-sm rounded hover:bg-blue-600"
              >
                Edit
              </button>
              <button
                onClick={() => confirmDelete(product)}
                className="bg-red-500 text-white px-3 py-1 text-sm rounded hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-full max-w-sm text-center">
            <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
            <p>
              Are you sure you want to delete{" "}
              <strong>{productToDelete?.name}</strong>?
            </p>
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllProducts;
