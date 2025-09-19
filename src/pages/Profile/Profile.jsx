import React, { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react"; // Optional: If you want icons

const tabs = [
  {
    label: "Profile",
    subRoutes: [
      { path: "overview", label: "Overview" },
      { path: "edit", label: "Edit Profile" },
    ],
  },
  { path: "orders", label: "Orders" },
  { path: "addresses", label: "Addresses" },
  { path: "wishlist", label: "Wishlist" },
  { path: "cart", label: "Cart" },
];

const Profile = () => {
  const location = useLocation();
  const [openSection, setOpenSection] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const matchedParent = tabs.find((tab) =>
      tab.subRoutes?.some((sub) => location.pathname.includes(sub.path))
    );
    setOpenSection(matchedParent?.label || null);
  }, [location.pathname]);

  const toggleSection = (label) => {
    setOpenSection((prev) => (prev === label ? null : label));
  };

  return (
    <div className="flex flex-col md:flex-row h-[100vh] max-w-7xl mx-auto relative">
      {/* Mobile Sidebar Toggle */}
      <div className="md:hidden p-4 flex justify-between items-center border-b">
        <h2 className="text-xl font-bold">My Account</h2>
        <button onClick={() => setSidebarOpen((prev) => !prev)}>
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`z-30 bg-white border-r md:static md:block md:w-64 w-64 fixed left-0 h-full overflow-auto transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="p-4 border-b hidden md:block">
          <h2 className="text-xl font-bold">My Account</h2>
        </div>
        <div className="p-4 space-y-2">
          {tabs.map((tab) =>
            tab.subRoutes ? (
              <div key={tab.label}>
                <button
                  onClick={() => toggleSection(tab.label)}
                  className={`w-full text-left font-semibold uppercase flex justify-between items-center ${
                    openSection === tab.label
                      ? "text-teal-600"
                      : "text-gray-600 hover:text-teal-500"
                  }`}
                >
                  {tab.label}
                  <span>{openSection === tab.label ? "▲" : "▼"}</span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openSection === tab.label ? "max-h-40" : "max-h-0"
                  }`}
                >
                  <div className="pl-3 space-y-1">
                    {tab.subRoutes.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className={`block text-sm py-1 border-l-4 transition ${
                          location.pathname.includes(sub.path)
                            ? "border-teal-600 text-teal-600 font-medium"
                            : "border-transparent text-gray-600 hover:text-teal-500"
                        }`}
                        onClick={() => setSidebarOpen(false)} // close drawer on mobile
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={tab.path}
                to={tab.path}
                className={`block text-sm py-2 border-l-4 pl-2 transition ${
                  location.pathname.includes(tab.path)
                    ? "border-teal-600 text-teal-600 font-medium"
                    : "border-transparent text-gray-600 hover:text-teal-500"
                }`}
                onClick={() => setSidebarOpen(false)} // close drawer on mobile
              >
                {tab.label}
              </Link>
            )
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
        <div className="bg-white rounded shadow p-6 h-full overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Profile;
