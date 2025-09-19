import React, { useEffect, useState } from "react";
import { db } from "../../firebase";
import {
  collection,
  addDoc,
  deleteDoc,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { toast } from "react-toastify";

const getHexFromName = (name) => {
  const dummy = document.createElement("div");
  dummy.style.color = name;
  document.body.appendChild(dummy);

  const computedColor = getComputedStyle(dummy).color;
  document.body.removeChild(dummy);

  const rgbMatch = computedColor.match(/\d+/g);
  if (rgbMatch && rgbMatch.length >= 3) {
    const [r, g, b] = rgbMatch;
    return (
      "#" +
      [r, g, b].map((x) => parseInt(x).toString(16).padStart(2, "0")).join("")
    );
  }
  return "#000000";
};

const ITEMS_PER_PAGE = 10;

const Variations = () => {
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [newSize, setNewSize] = useState("");
  const [editingSizeId, setEditingSizeId] = useState(null);
  const [editingSizeValue, setEditingSizeValue] = useState("");
  const [sizeSearch, setSizeSearch] = useState("");
  const [colorSearch, setColorSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [sizePage, setSizePage] = useState(1);
  const [colorPage, setColorPage] = useState(1);

  const [newColor, setNewColor] = useState("#000000");
  const [newColorName, setNewColorName] = useState("");
  const [editingColorId, setEditingColorId] = useState(null);
  const [editingColorName, setEditingColorName] = useState("");
  const [editingColorHex, setEditingColorHex] = useState("#000000");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const sizeSnap = await getDocs(collection(db, "sizes"));
    const colorSnap = await getDocs(collection(db, "colors"));
    setSizes(sizeSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    setColors(colorSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
  };

  const addSize = async () => {
    if (!newSize.trim()) return;
    await addDoc(collection(db, "sizes"), { value: newSize.trim() });
    setNewSize("");
    fetchData();
    toast.success("Size added");
  };

  const startEditSize = (size) => {
    setEditingSizeId(size.id);
    setEditingSizeValue(size.value);
  };

  const cancelEditSize = () => {
    setEditingSizeId(null);
    setEditingSizeValue("");
  };

  const saveEditSize = async () => {
    try {
      await updateDoc(doc(db, "sizes", editingSizeId), {
        value: editingSizeValue,
      });
      cancelEditSize();
      fetchData();
      toast.success("Size updated");
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const addColor = async () => {
    if (!newColorName.trim()) return;
    const hexFromName = getHexFromName(newColorName.trim());
    await addDoc(collection(db, "colors"), {
      name: newColorName.trim(),
      hex: hexFromName,
    });
    setNewColor("#000000");
    setNewColorName("");
    fetchData();
    toast.success("Color added");
  };

  const startEditColor = (color) => {
    setEditingColorId(color.id);
    setEditingColorName(color.name);
    setEditingColorHex(color.hex);
  };

  const cancelEditColor = () => {
    setEditingColorId(null);
    setEditingColorName("");
    setEditingColorHex("#000000");
  };

  const saveEditColor = async () => {
    try {
      await updateDoc(doc(db, "colors", editingColorId), {
        name: editingColorName,
        hex: editingColorHex,
      });
      cancelEditColor();
      fetchData();
      toast.success("Color updated");
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const deleteItem = async (collectionName, id) => {
    await deleteDoc(doc(db, collectionName, id));
    fetchData();
    toast.success("Deleted successfully");
  };

  const filteredSortedSizes = sizes
    .filter((s) => s.value.toLowerCase().includes(sizeSearch.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.value.localeCompare(b.value) : b.value.localeCompare(a.value)));

  const totalSizePages = Math.ceil(filteredSortedSizes.length / ITEMS_PER_PAGE);
  const paginatedSizes = filteredSortedSizes.slice(
    (sizePage - 1) * ITEMS_PER_PAGE,
    sizePage * ITEMS_PER_PAGE
  );

  const filteredSortedColors = colors
    .filter((c) => c.name.toLowerCase().includes(colorSearch.toLowerCase()))
    .sort((a, b) => (sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)));

  const totalColorPages = Math.ceil(filteredSortedColors.length / ITEMS_PER_PAGE);
  const paginatedColors = filteredSortedColors.slice(
    (colorPage - 1) * ITEMS_PER_PAGE,
    colorPage * ITEMS_PER_PAGE
  );

  return (
    <div className="bg-white p-6 rounded shadow max-w-7xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Manage Sizes & Colors</h2>

      <div className="mb-6 flex justify-between">
        <input
          type="text"
          placeholder="Search sizes/colors..."
          className="border px-3 py-2 rounded w-1/2"
          onChange={(e) => {
            setSizeSearch(e.target.value);
            setColorSearch(e.target.value);
            setSizePage(1);
            setColorPage(1);
          }}
        />
        <button
          onClick={() => setSortAsc(!sortAsc)}
          className="bg-gray-200 px-4 py-2 rounded"
        >
          Sort {sortAsc ? "↓" : "↑"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Sizes */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Sizes</h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              placeholder="Enter size (e.g., M)"
              className="border px-3 py-2 rounded w-full"
            />
            <button
              onClick={addSize}
              className="bg-teal-600 text-white px-4 rounded"
            >
              Add
            </button>
          </div>
          <table className="min-w-full bg-gray-50 border">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Size</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSizes.map((size) => (
                <tr key={size.id} className="border-t">
                  <td className="px-4 py-2">
                    {editingSizeId === size.id ? (
                      <input
                        type="text"
                        value={editingSizeValue}
                        onChange={(e) => setEditingSizeValue(e.target.value)}
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      size.value
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingSizeId === size.id ? (
                      <>
                        <button
                          onClick={saveEditSize}
                          className="text-green-600 hover:underline text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEditSize}
                          className="text-gray-600 hover:underline text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditSize(size)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteItem("sizes", size.id)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex justify-center gap-4">
            <button
              onClick={() => setSizePage((prev) => Math.max(1, prev - 1))}
              className="text-sm text-teal-600 hover:underline disabled:opacity-50"
              disabled={sizePage === 1}
            >
              ⬅ Prev
            </button>
            <span className="text-sm">Page {sizePage} of {totalSizePages}</span>
            <button
              onClick={() => setSizePage((prev) => Math.min(prev + 1, totalSizePages))}
              className="text-sm text-teal-600 hover:underline disabled:opacity-50"
              disabled={sizePage === totalSizePages}
            >
              Next ➡
            </button>
          </div>
        </div>

        {/* Colors */}
        <div>
          <h3 className="text-lg font-semibold mb-2">Colors</h3>
          <div className="flex gap-2 mb-4 items-center">
            <input
              type="text"
              value={newColorName}
              onChange={(e) => {
                const name = e.target.value;
                setNewColorName(name);
                setNewColor(getHexFromName(name));
              }}
              placeholder="Color name (e.g., Red)"
              className="border px-3 py-2 rounded w-full"
            />
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="w-12 h-12 border rounded"
            />
            <button
              onClick={addColor}
              className="bg-teal-600 text-white px-4 rounded"
            >
              Add
            </button>
          </div>
          <table className="min-w-full bg-gray-50 border">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Color</th>
                <th className="px-4 py-2 text-left">Hex</th>
                <th className="px-4 py-2 text-left">Picker</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedColors.map((color) => (
                <tr key={color.id} className="border-t">
                  <td className="px-4 py-2">
                    {editingColorId === color.id ? (
                      <input
                        type="text"
                        value={editingColorName}
                        onChange={(e) => {
                          const name = e.target.value;
                          setEditingColorName(name);
                          setEditingColorHex(getHexFromName(name));
                        }}
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      color.name
                    )}
                  </td>
                  <td className="px-4 py-2">{color.hex}</td>
                  <td className="px-4 py-2">
                    {editingColorId === color.id ? (
                      <input
                        type="color"
                        value={editingColorHex}
                        onChange={(e) => setEditingColorHex(e.target.value)}
                        className="w-8 h-8 border rounded"
                      />
                    ) : (
                      <div
                        className="w-8 h-8 rounded border"
                        style={{ backgroundColor: color.hex }}
                      ></div>
                    )}
                  </td>
                  <td className="px-4 py-2 space-x-2">
                    {editingColorId === color.id ? (
                      <>
                        <button
                          onClick={saveEditColor}
                          className="text-green-600 hover:underline text-sm"
                        >
                          Save
                        </button>
                        <button
                          onClick={cancelEditColor}
                          className="text-gray-600 hover:underline text-sm"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEditColor(color)}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteItem("colors", color.id)}
                          className="text-red-600 hover:underline text-sm"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-4 flex justify-center gap-4">
            <button
              onClick={() => setColorPage((prev) => Math.max(1, prev - 1))}
              className="text-sm text-teal-600 hover:underline disabled:opacity-50"
              disabled={colorPage === 1}
            >
              ⬅ Prev
            </button>
            <span className="text-sm">Page {colorPage} of {totalColorPages}</span>
            <button
              onClick={() => setColorPage((prev) => Math.min(prev + 1, totalColorPages))}
              className="text-sm text-teal-600 hover:underline disabled:opacity-50"
              disabled={colorPage === totalColorPages}
            >
              Next ➡
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Variations;
