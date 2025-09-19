import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { toast } from "react-toastify";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingOrderNumber, setEditingOrderNumber] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const q = query(collection(db, "categories"), orderBy("orderNumber", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cats = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCategories(cats);
    }, (error) => {
      toast.error("Failed to load categories");
      console.error(error);
    });

    return () => unsubscribe();
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) return;

    // Determine the order number by finding the maximum current order number + 1
    const maxOrderNumber = categories.length > 0
      ? Math.max(...categories.map((cat) => cat.orderNumber)) + 1
      : 1;

    try {
      await addDoc(collection(db, "categories"), {
        name: newCategory.trim(),
        createdAt: serverTimestamp(),
        orderNumber: maxOrderNumber, // Add the order number
      });
      toast.success("Category added");
      setNewCategory("");
    } catch (err) {
      toast.error("Failed to add category");
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, "categories", id));
      toast.success("Category deleted");
    } catch (err) {
      toast.error("Failed to delete category");
      console.error(err);
    }
  };

  const handleEdit = (id, name, orderNumber) => {
    setEditingId(id);
    setEditingName(name);
    setEditingOrderNumber(orderNumber);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
    setEditingOrderNumber(null);
  };

  const handleSaveEdit = async (id) => {
    if (!editingName.trim()) return;

    try {
      await updateDoc(doc(db, "categories", id), {
        name: editingName.trim(),
        orderNumber: editingOrderNumber, // Update the order number
      });
      toast.success("Category updated");
      setEditingId(null);
      setEditingName("");
      setEditingOrderNumber(null);
    } catch (err) {
      toast.error("Failed to update category");
      console.error(err);
    }
  };

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedCategories = [...filteredCategories].sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    return sortOrder === "asc" ? aName.localeCompare(bName) : bName.localeCompare(aName);
  });

  const totalPages = Math.ceil(sortedCategories.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCategories = sortedCategories.slice(startIndex, startIndex + itemsPerPage);

  const toggleSort = () => {
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
        <h2 className="text-2xl font-bold text-gray-800">Manage Categories</h2>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300 px-4 py-2 rounded focus:outline-teal-500 w-full md:w-64"
        />
      </div>

      <form onSubmit={handleAddCategory} className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Enter category name"
          value={newCategory}
          onChange={(e) => setNewCategory(e.target.value)}
          className="border rounded px-4 py-2 w-full focus:outline-teal-500"
        />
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
              <th className="px-4 py-2 text-left cursor-pointer" onClick={toggleSort}>
                Name {sortOrder === "asc" ? "▲" : "▼"}
              </th>
              <th className="px-4 py-2 text-left">Order</th>
              <th className="px-4 py-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCategories.length > 0 ? (
              paginatedCategories.map((cat) => (
                <tr key={cat.id} className="border-t text-gray-800">
                  <td className="px-4 py-2">
                    {editingId === cat.id ? (
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="border px-2 py-1 rounded w-full"
                      />
                    ) : (
                      cat.name
                    )}
                  </td>
                  <td className="px-4 py-2">
                    {editingId === cat.id ? (
                      <input
                        type="number"
                        value={editingOrderNumber}
                        onChange={(e) => setEditingOrderNumber(Number(e.target.value))}
                        className="border px-2 py-1 rounded w-full"
                      />
                    ) : (
                      cat.orderNumber
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingId === cat.id ? (
                      <>
                        <button
                          onClick={() => handleSaveEdit(cat.id)}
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
                          onClick={() => handleEdit(cat.id, cat.name, cat.orderNumber)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(cat.id)}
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
                  No categories found.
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

export default Categories;
