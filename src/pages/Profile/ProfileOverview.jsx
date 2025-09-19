import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase";

const ProfileOverview = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState(null);

  // 🔄 Fetch Firestore user data on mount
  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        try {
          const userRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(userRef);

          if (docSnap.exists()) {
            setUserData(docSnap.data());
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      }
    };

    fetchUserData();
  }, [user]);

  const defaultAddress = userData?.addresses?.find((addr) => addr.isDefault);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800">
          Welcome, {userData?.username || user?.displayName || "Guest"}
        </h2>
        <p className="text-gray-600">{user?.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Account Info */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Account Info</h3>
          <img
            src={
              userData?.profilePicUrl || user?.photoURL || "/images/default-avatar.png"
            }
            alt="Profile"
            className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
          />
          <p>
            <strong>Full Name:</strong> {userData?.fullName || "N/A"}
          </p>
          <p>
            <strong>Username:</strong> {userData?.username || "N/A"}
          </p>
          <p>
            <strong>Email:</strong> {userData?.email || "N/A"}
          </p>
          <p>
            <strong>Phone Number:</strong> {userData?.phone || "Not available"}
          </p>
        </div>

        {/* Membership Info */}
        <div className="bg-white rounded shadow p-4">
          <h3 className="text-lg font-semibold mb-2">Membership</h3>
          <p>Standard Member</p>
          <p className="text-sm text-gray-500">Loyalty rewards coming soon!</p>

          {defaultAddress && (
            <div className="mt-4">
              <h4 className="text-md font-semibold mb-1">Default Address</h4>
              <p>{defaultAddress.name}</p>
              <p>{defaultAddress.addressLine}</p>
              <p>
                {defaultAddress.city}, {defaultAddress.state} -{" "}
                {defaultAddress.pincode}
              </p>
              {defaultAddress.phone && (
                <p className="text-sm text-gray-600 mt-1">
                  Phone: {defaultAddress.phone}
                </p>
              )}
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileOverview;
