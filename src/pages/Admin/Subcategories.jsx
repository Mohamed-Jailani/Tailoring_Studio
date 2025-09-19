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

const Subcategories = () => {
  const [subcategories, setSubcategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newSubcategory, setNewSubcategory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  useEffect(() => {
    const unsubscribe = onSnapshot(
      query(collection(db, "subcategories"), orderBy("order", "asc")),
      (snapshot) => {
        const subs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSubcategories(subs);
        setCurrentPage(1);
      }
    );

    const fetchCategories = async () => {
      const snap = await getDocs(collection(db, "categories"));
      const cats = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setCategories(cats);
    };

    fetchCategories();

    return () => unsubscribe();
  }, []);

  const handleAddSubcategory = async (e) => {
    e.preventDefault();
    if (!newSubcategory.trim() || !selectedCategory) return;

    try {
      const snapshot = await getDocs(collection(db, "subcategories"));
      const maxOrder = snapshot.size > 0
        ? Math.max(...snapshot.docs.map(doc => doc.data().order || 0))
        : 0;

      await addDoc(collection(db, "subcategories"), {
        name: newSubcategory.trim(),
        categoryId: selectedCategory,
        createdAt: new Date(),
        order: maxOrder + 1,
      });

      toast.success("Subcategory added");
      setNewSubcategory("");
      setSelectedCategory("");
    } catch (err) {
      toast.error("Failed to add subcategory");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, "subcategories", id));
      toast.success("Subcategory deleted");
    } catch (err) {
      toast.error("Failed to delete subcategory");
    }
  };

  const handleEdit = (id, name, categoryId) => {
    setEditingId(id);
    setEditingName(name);
    setEditingCategoryId(categoryId);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingCategoryId("");
  };

  const handleSaveEdit = async (id) => {
    if (!editingName.trim() || !editingCategoryId) return;

    try {
      await updateDoc(doc(db, "subcategories", id), {
        name: editingName.trim(),
        categoryId: editingCategoryId,
      });
      toast.success("Subcategory updated");
      handleCancelEdit();
    } catch (err) {
      toast.error("Failed to update subcategory");
    }
  };

  const getCategoryName = (categoryId) => {
    const cat = categories.find((c) => c.id === categoryId);
    return cat?.name || "Unknown";
  };

  const filteredSubcategories = subcategories.filter((sub) => {
    const subName = sub.name?.toLowerCase() || "";
    const categoryName = getCategoryName(sub.categoryId)?.toLowerCase() || "";
    const query = searchQuery.trim().toLowerCase();
    return subName.includes(query) || categoryName.includes(query);
  });

  const sortedSubcategories = filteredSubcategories.sort((a, b) => {
    let aField = sortField === "name" ? a.name : getCategoryName(a.categoryId);
    let bField = sortField === "name" ? b.name : getCategoryName(b.categoryId);
    if (!aField || !bField) return 0;
    aField = aField.toLowerCase();
    bField = bField.toLowerCase();
    if (sortOrder === "asc") return aField.localeCompare(bField);
    else return bField.localeCompare(aField);
  });

  const totalPages = Math.ceil(sortedSubcategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedSubcategories = sortedSubcategories.slice(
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
        <h2 className="text-2xl font-bold text-gray-800">Manage Subcategories</h2>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300 px-4 py-2 rounded focus:outline-teal-500 w-full md:w-64"
        />
      </div>

      <form
        onSubmit={handleAddSubcategory}
        className="flex gap-3 mb-6 flex-col md:flex-row"
      >
        <input
          type="text"
          placeholder="Enter subcategory name"
          value={newSubcategory}
          onChange={(e) => setNewSubcategory(e.target.value)}
          className="border rounded px-4 py-2 w-full focus:outline-teal-500"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="border rounded px-4 py-2 w-full md:w-auto"
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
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
              <th className="px-4 py-2 text-left cursor-pointer" onClick={() => toggleSort("name")}>
                Name {sortField === "name" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
              </th>
              <th className="px-4 py-2 text-left cursor-pointer" onClick={() => toggleSort("category")}>
                Category {sortField === "category" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
              </th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedSubcategories.length > 0 ? (
              paginatedSubcategories.map((sub) => (
                <tr key={sub.id} className="border-t text-gray-800">
                  <td className="px-4 py-2">
                    {editingId === sub.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="border px-2 py-1 rounded w-full"
                      />
                    ) : (
                      sub.name
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === sub.id ? (
                      <select
                        value={editingCategoryId}
                        onChange={(e) => setEditingCategoryId(e.target.value)}
                        className="border rounded px-2 py-1"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      getCategoryName(sub.categoryId)
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingId === sub.id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(sub.id)}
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
                          onClick={() => handleEdit(sub.id, sub.name, sub.categoryId)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(sub.id)}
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
                <td colSpan="3" className="text-center py-4 text-gray-500">
                  No subcategories found.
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

export default Subcategories;
