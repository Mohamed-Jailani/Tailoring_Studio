import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, storage } from "../../firebase";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Eye, EyeOff } from "lucide-react";
import imageCompression from "browser-image-compression";
import { toast } from "react-toastify";

const EditProfile = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    username: "",
    dob: "",
    phone: "",
    gender: "",
    email: "",
    profilePicUrl: "",
  });
  const [newProfilePic, setNewProfilePic] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setForm({
            fullName: data.fullName || "",
            username: data.username || "",
            dob: data.dob || "",
            phone: data.phone || "",
            gender: data.gender || "",
            email: data.email || user.email || "",
            profilePicUrl: data.profilePicUrl || "",
          });
        }
      }
    };
    fetchUserData();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfilePicChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const compressedFile = await imageCompression(file, {
          maxSizeMB: 0.05,
          maxWidthOrHeight: 500,
          useWebWorker: true,
        });
        setNewProfilePic(compressedFile);
        setPreview(URL.createObjectURL(compressedFile));
      } catch (error) {
        toast.error("❌ Failed to compress image.");
        console.error(error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let profilePicUrl = form.profilePicUrl;

      if (newProfilePic) {
        const storageRef = ref(storage, `profile_pics/${user.uid}`);
        await uploadBytes(storageRef, newProfilePic);
        profilePicUrl = await getDownloadURL(storageRef);
      }

      await updateDoc(doc(db, "users", user.uid), {
        ...form,
        profilePicUrl,
      });

      toast.success(" Profile updated successfully!");
    } catch (err) {
      toast.error(" Failed to update profile.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 bg-white p-6 rounded shadow space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Edit Profile</h2>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
        <div className="md:col-span-2 flex items-center gap-4">
          <img
            src={preview || form.profilePicUrl || "/images/default-avatar.png"}
            alt="Profile"
            className="w-16 h-16 rounded-full object-cover border"
          />
          <input type="file" accept="image/*" onChange={handleProfilePicChange} />
        </div>

        <div>
          <label className="block text-sm font-medium">Full Name</label>
          <input name="fullName" value={form.fullName} onChange={handleChange} className="w-full border px-3 py-2 rounded" required />
        </div>

        <div>
          <label className="block text-sm font-medium">Username</label>
          <input name="username" value={form.username} onChange={handleChange} className="w-full border px-3 py-2 rounded" required />
        </div>

        <div className="relative md:col-span-2">
          <label className="block text-sm font-medium">Email</label>
          <input
            name="email"
            value={form.email}
            disabled
            className="w-full border px-3 py-2 rounded bg-gray-100 text-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium">Phone Number</label>
          <input name="phone" value={form.phone} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        </div>

        <div>
          <label className="block text-sm font-medium">Gender</label>
          <select name="gender" value={form.gender} onChange={handleChange} className="w-full border px-3 py-2 rounded">
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium">Date of Birth</label>
          <input type="date" name="dob" value={form.dob} onChange={handleChange} className="w-full border px-3 py-2 rounded" />
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-teal-500 text-white font-semibold py-2 rounded hover:bg-teal-600 transition ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Updating..." : "Update Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
