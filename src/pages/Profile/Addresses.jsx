import React, { useEffect, useState } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../context/AuthContext";

const Addresses = () => {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newAddress, setNewAddress] = useState({
    name: "",
    addressLine: "",
    city: "",
    state: "",
    pincode: "",
    phone: "",
    isDefault: false,
  });

  useEffect(() => {
    const fetchAddresses = async () => {
      if (user) {
        const userRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          setAddresses(docSnap.data().addresses || []);
        }
      }
    };
    fetchAddresses();
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const saveAddress = async () => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);

    // If set as default, unset all others first
    let updatedAddresses = addresses.map((addr) =>
      newAddress.isDefault ? { ...addr, isDefault: false } : addr
    );

    if (editMode) {
      updatedAddresses = updatedAddresses.map((addr) =>
        addr.id === editingId ? { ...newAddress, id: editingId } : addr
      );
    } else {
      updatedAddresses.push({ ...newAddress, id: Date.now() });
    }

    await updateDoc(userRef, { addresses: updatedAddresses });
    setAddresses(updatedAddresses);
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditMode(false);
    setEditingId(null);
    setNewAddress({
      name: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
      phone: "",
      isDefault: false,
    });
  };

  const handleEdit = (addr) => {
    setEditMode(true);
    setEditingId(addr.id);
    setNewAddress({ ...addr });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow">
        <h2 className="text-xl font-bold text-gray-800">My Addresses</h2>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Address
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="relative border rounded-lg p-4 bg-white shadow hover:shadow-md transition"
          >
            <h3 className="text-lg font-semibold mb-1">{addr.name}</h3>
            <p>{addr.addressLine}</p>
            <p>
              {addr.city}, {addr.state} - {addr.pincode}
            </p>
            {addr.phone && (
              <p className="text-sm text-gray-500 mt-1">Phone: {addr.phone}</p>
            )}

            {addr.isDefault && (
              <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                Default
              </span>
            )}

            <button
              onClick={() => handleEdit(addr)}
              className="mt-3 text-sm text-blue-600 hover:underline"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-md w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">
              {editMode ? "Edit Address" : "Add New Address"}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {["name", "addressLine", "city", "state", "pincode", "phone"].map(
                (field) => (
                  <input
                    key={field}
                    type="text"
                    name={field}
                    placeholder={field[0].toUpperCase() + field.slice(1)}
                    value={newAddress[field]}
                    onChange={handleChange}
                    className="border p-2 rounded"
                  />
                )
              )}
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={newAddress.isDefault}
                  onChange={handleChange}
                />
                Set as default address
              </label>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={closeModal}
                className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={saveAddress}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                {editMode ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Addresses;
