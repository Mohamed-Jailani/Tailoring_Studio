import { Outlet, Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  LayoutDashboard,
  Folder,
  Layers,
  Package,
  ShoppingCart,
  Palette,
  Boxes,
  Icon,
  BanknoteArrowUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleDarkMode = () => setDarkMode(!darkMode);

  const menuItems = [
    { to: "/admin", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    {
      to: "/admin/categories",
      label: "Categories",
      icon: <Folder size={18} />,
    },
    {
      to: "/admin/subcategories",
      label: "Subcategories",
      icon: <Layers size={18} />,
    },
    {
      to: "/admin/innercategories",
      label: "Inner Categories",
      icon: <Package size={18} />,
    },
    {
      to: "/admin/banners",
      label: "Upload Banners",
      icon: <BanknoteArrowUp size={18} />,
    },
    {
      to: "/admin/variations",
      label: "Variations",
      icon: <Palette size={18} />,
    },
    {
      to: "/admin/add-products",
      label: "Add Products",
      icon: <ShoppingCart size={18} />,
    },
    {
      to: "/admin/all-products",
      label: "All Products",
      icon: <Boxes size={18} />,
    },
  ];

  return (
    <div
      className={`flex h-screen ${darkMode ? "bg-gray-900 text-white" : ""}`}
    >
      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 z-40 p-4 transition-transform bg-gray-800 text-white ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="mb-6 text-xl font-bold">Admin Panel</div>
        <nav className="flex flex-col space-y-2">
          {menuItems.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 hover:underline px-2 py-1 rounded ${
                location.pathname === to
                  ? "bg-teal-600 text-white font-semibold"
                  : ""
              }`}
              onClick={() => setIsSidebarOpen(false)}
            >
              {icon}
              {label}
            </Link>
          ))}
          <button
            onClick={() => {
              alert("Logging out...");
              navigate("/");
            }}
            className="mt-4 text-left text-red-400 hover:text-red-600 flex items-center gap-2"
          >
            <LogOut size={16} /> Logout
          </button>
        </nav>
      </aside>

      {/* Overlay for Mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-30 md:hidden"
          onClick={toggleSidebar}
        ></div>
      )}

      {/* Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div
          className={`flex items-center justify-between p-4 md:hidden ${
            darkMode ? "bg-gray-900 text-white" : "bg-gray-100"
          }`}
        >
          <h2 className="text-xl font-bold">Admin Panel</h2>
          <div className="flex items-center gap-3">
            {/* <button onClick={toggleDarkMode}>
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button> */}
            <button onClick={toggleSidebar}>
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Main Scrollable Content */}
        <main
          className={`flex-1 overflow-y-auto p-6 ${
            darkMode ? "bg-gray-800 text-white" : "bg-gray-100"
          }`}
        >
          {/* <div className="hidden md:flex justify-end gap-3 mb-4">
          <button onClick={toggleDarkMode} className="text-sm flex items-center gap-1 text-gray-600 hover:text-black dark:text-white">
            {darkMode ? <Sun size={16} /> : <Moon size={16} />} Toggle Dark Mode
          </button>
          <button onClick={() => alert('Logging out...')} className="text-sm flex items-center gap-1 text-red-500 hover:text-red-700">
            <LogOut size={16} /> Logout
          </button>
        </div> */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
