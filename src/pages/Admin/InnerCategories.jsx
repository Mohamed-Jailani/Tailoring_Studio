import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import { toast } from "react-toastify";

const InnerCategories = () => {
  const [innerCategories, setInnerCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  const [newInnerCategory, setNewInnerCategory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [editingSubId, setEditingSubId] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, "innerCategories"), orderBy("createdAt", "desc")),
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setInnerCategories(data);
      }
    );

    const fetchAll = async () => {
      const catSnap = await getDocs(collection(db, "categories"));
      setCategories(catSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

      const subSnap = await getDocs(collection(db, "subcategories"));
      setSubcategories(subSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    };

    fetchAll();
    return () => unsubscribe();
  }, []);

  const filteredSubcategories = subcategories.filter(
    (sub) => sub.categoryId === selectedCategory
  );

  const handleAddInnerCategory = async (e) => {
    e.preventDefault();
    if (!newInnerCategory.trim() || !selectedSubcategory || !selectedCategory) return;

    try {
      await addDoc(collection(db, "innerCategories"), {
        name: newInnerCategory.trim(),
        subcategoryId: selectedSubcategory,
        categoryId: selectedCategory,
        createdAt: new Date(),
      });
      toast.success("Inner Category added");
      setNewInnerCategory("");
      setSelectedSubcategory("");
      setSelectedCategory("");
    } catch (err) {
      toast.error("Failed to add inner category");
    }
  };

  const handleEdit = (id, name, catId, subId) => {
    setEditingId(id);
    setEditingName(name);
    setEditingCategoryId(catId);
    setEditingSubId(subId);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingCategoryId("");
    setEditingSubId("");
  };

  const handleSaveEdit = async (id) => {
    if (!editingName.trim() || !editingSubId || !editingCategoryId) return;

    try {
      await updateDoc(doc(db, "innerCategories", id), {
        name: editingName.trim(),
        subcategoryId: editingSubId,
        categoryId: editingCategoryId,
      });
      toast.success("Inner category updated");
      handleCancelEdit();
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, "innerCategories", id));
      toast.success("Inner category deleted");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    return cat?.name || "Unknown";
  };

  const getSubcategoryName = (subId) => {
    const sub = subcategories.find((s) => s.id === subId);
    return sub?.name || "Unknown";
  };

  const filteredInnerCategories = innerCategories.filter((item) => {
    const query = searchQuery.toLowerCase();
    return (
      item.name.toLowerCase().includes(query) ||
      getCategoryName(item.categoryId).toLowerCase().includes(query) ||
      getSubcategoryName(item.subcategoryId).toLowerCase().includes(query)
    );
  });

  const sortedInnerCategories = filteredInnerCategories.sort((a, b) => {
    const getField = (item, field) => {
      if (field === "name") return item.name.toLowerCase();
      if (field === "category") return getCategoryName(item.categoryId).toLowerCase();
      if (field === "subcategory") return getSubcategoryName(item.subcategoryId).toLowerCase();
      return "";
    };
    const aField = getField(a, sortField);
    const bField = getField(b, sortField);
    return sortOrder === "asc" ? aField.localeCompare(bField) : bField.localeCompare(aField);
  });

  const totalPages = Math.ceil(sortedInnerCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedInnerCategories = sortedInnerCategories.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Manage Inner Categories</h2>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300 px-4 py-2 rounded focus:outline-teal-500 w-full md:w-64"
        />
      </div>

      <form onSubmit={handleAddInnerCategory} className="grid md:grid-cols-4 gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter inner category name"
          value={newInnerCategory}
          onChange={(e) => setNewInnerCategory(e.target.value)}
          className="border rounded px-4 py-2 w-full focus:outline-teal-500"
        />
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setSelectedSubcategory("");
          }}
          className="border rounded px-4 py-2"
        >
          <option value="">Select main category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <select
          value={selectedSubcategory}
          onChange={(e) => setSelectedSubcategory(e.target.value)}
          className="border rounded px-4 py-2"
        >
          <option value="">Select subcategory</option>
          {filteredSubcategories.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700"
        >
          Add
        </button>
      </form>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-gray-50 border rounded">
          <thead className="bg-gray-100 text-gray-700 text-sm">
            <tr>
              <th className="px-4 py-2 text-left cursor-pointer" onClick={() => toggleSort("name")}>Name {sortField === "name" ? (sortOrder === "asc" ? "▲" : "▼") : ""}</th>
              <th className="px-4 py-2 text-left cursor-pointer" onClick={() => toggleSort("category")}>Main Category {sortField === "category" ? (sortOrder === "asc" ? "▲" : "▼") : ""}</th>
              <th className="px-4 py-2 text-left cursor-pointer" onClick={() => toggleSort("subcategory")}>Subcategory {sortField === "subcategory" ? (sortOrder === "asc" ? "▲" : "▼") : ""}</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedInnerCategories.length > 0 ? (
              paginatedInnerCategories.map((item) => (
                <tr key={item.id} className="border-t text-gray-800">
                  <td className="px-4 py-2">
                    {editingId === item.id ? (
                      <input
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === item.id ? (
                      <select
                        value={editingCategoryId}
                        onChange={(e) => {
                          setEditingCategoryId(e.target.value);
                          setEditingSubId("");
                        }}
                        className="border px-2 py-1 rounded"
                      >
                        <option value="">Select main category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      getCategoryName(item.categoryId)
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === item.id ? (
                      <select
                        value={editingSubId}
                        onChange={(e) => setEditingSubId(e.target.value)}
                        className="border px-2 py-1 rounded"
                      >
                        <option value="">Select subcategory</option>
                        {subcategories
                          .filter((sub) => sub.categoryId === editingCategoryId)
                          .map((sub) => (
                            <option key={sub.id} value={sub.id}>
                              {sub.name}
                            </option>
                          ))}
                      </select>
                    ) : (
                      getSubcategoryName(item.subcategoryId)
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingId === item.id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(item.id)}
                          className="text-green-600 hover:underline text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="text-gray-600 hover:underline text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() =>
                            handleEdit(
                              item.id,
                              item.name,
                              item.categoryId,
                              item.subcategoryId
                            )
                          }
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center py-4 text-gray-500">
                  No inner categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="text-sm text-teal-600 hover:underline disabled:opacity-50"
          >
            ⬅ Previous
          </button>
          <span className="text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="text-sm text-teal-600 hover:underline disabled:opacity-50"
          >
            Next ➡
          </button>
        </div>
      )}
    </div>
  );
};

export default InnerCategories;