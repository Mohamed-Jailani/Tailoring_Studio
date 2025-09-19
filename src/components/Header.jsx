import React, { useEffect, useState } from "react";
import { Menu, X, User, Heart, ShoppingCart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCartWishlist } from "../context/CartWishlistContext";
import { auth, db } from "../firebase";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import {
  collection,
  query,
  where,
  doc,
  getDoc,
  onSnapshot,
} from "firebase/firestore";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [hoveredSubCategory, setHoveredSubCategory] = useState(null);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  const { user } = useAuth();
  const { cartCount, wishlistCount } = useCartWishlist();
  const navigate = useNavigate();

  const toggleMenu = () => setIsOpen(!isOpen);
  const toggleProfileDropdown = () => setProfileDropdownOpen(!profileDropdownOpen);
  
  // Fetch username
  useEffect(() => {
    const fetchUsername = async () => {
      if (user) {
        try {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            setUsername(userSnap.data().username || "");
          }
        } catch (err) {
          setError("Error fetching user data.");
        }
      }
    };
    fetchUsername();
  }, [user]);

  // Real-time sync for categories, subcategories, innerCategories
  useEffect(() => {
    const unsubscribers = [];

    const fetchAllData = async () => {
      try {
        const categoryUnsub = onSnapshot(collection(db, "categories"), (catSnap) => {
          const catList = [];

          catSnap.forEach((catDoc) => {
            const cat = { id: catDoc.id, ...catDoc.data(), subcategories: [] };

            const subQuery = query(
              collection(db, "subcategories"),
              where("categoryId", "==", catDoc.id)
            );

            const subUnsub = onSnapshot(subQuery, (subSnap) => {
              const subList = [];

              subSnap.forEach((subDoc) => {
                const sub = {
                  id: subDoc.id,
                  ...subDoc.data(),
                  innerCategories: [],
                };

                const innerQuery = query(
                  collection(db, "innerCategories"),
                  where("subcategoryId", "==", subDoc.id)
                );

                const innerUnsub = onSnapshot(innerQuery, (innerSnap) => {
                  sub.innerCategories = innerSnap.docs.map((d) => ({
                    id: d.id,
                    ...d.data(),
                  }));

                  const idx = subList.findIndex((s) => s.id === sub.id);
                  if (idx !== -1) subList[idx] = sub;
                  else subList.push(sub);

                  const catIdx = catList.findIndex((c) => c.id === cat.id);
                  if (catIdx !== -1) {
                    catList[catIdx].subcategories = [...subList];
                    setCategories([...catList]);
                  }
                });

                unsubscribers.push(innerUnsub);
              });

              cat.subcategories = subList;
              const existingCatIndex = catList.findIndex((c) => c.id === cat.id);
              if (existingCatIndex !== -1) catList[existingCatIndex] = cat;
              else catList.push(cat);

              setCategories([...catList]);
            });

            unsubscribers.push(subUnsub);
          });

          setCategories(catList);
        });

        unsubscribers.push(categoryUnsub);
      } catch (err) {
        setError("Error fetching categories.");
      }
    };

    fetchAllData();

    return () => unsubscribers.forEach((unsub) => unsub());
  }, []);

  return (
    <header className="sticky top-0 z-50 shadow-md bg-white">
      <div className="max-w-7xl mx-auto flex justify-between items-center py-3 px-6 bg-[#1ba338]">
        <a href="/" className="flex items-center">
          <img
            src="/images/bawa_logo-removebg.svg"
            alt="Bawa Logo"
            className="h-12 hover:scale-110 transition-transform"
          />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex gap-6 text-white font-semibold uppercase">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() =>
                setActiveCategory((prev) => (prev === cat.id ? null : cat.id))
              }
              className={`transition ${activeCategory === cat.id ? "underline underline-offset-4" : ""}`}
            >
              {cat.name}
            </button>
          ))}
        </nav>

        {/* Right Side Icons */}
        <div className="flex items-center gap-4 text-white">
          {/* Wishlist */}
          <Link to="/profile/wishlist" className="relative hover:scale-110 transition">
            <Heart size={24} />
            {wishlistCount > 0 && (
              <span className="absolute -top-2 -right-2 text-xs bg-red-500 text-white rounded-full px-1">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link to="/profile/cart" className="relative hover:scale-110 transition">
            <ShoppingCart size={24} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 text-xs bg-red-500 text-white rounded-full px-1">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile */}
          <div className="relative">
            <button title="Profile" onClick={toggleProfileDropdown} className="hover:scale-110 transition">
              <User size={24} />
            </button>
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-4 px-6 z-50 animate-fade-down">
                {user ? (
                  <>
                    <p className="text-gray-800 font-semibold mb-3">👋 Hello, {username || "User"}!</p>
                    <div className="flex flex-col gap-3 text-gray-700 font-semibold text-sm">
                      <Link to="/profile/overview">My Profile</Link>
                      <button
                        onClick={async () => {
                          try {
                            const { signOut } = await import("firebase/auth");
                            await signOut(auth);
                            toast.success("Logged out successfully!");
                            setProfileDropdownOpen(false);
                            setTimeout(() => navigate("/"), 1500);
                          } catch (err) {
                            toast.error("Logout failed.");
                          }
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        Logout
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-gray-800 font-semibold mb-3">👋 Welcome!</p>
                    <div className="flex flex-col gap-3 text-sm font-semibold">
                      <Link to="/login" className="text-teal-500 hover:text-teal-700">Login</Link>
                      <Link to="/register" className="text-teal-500 hover:text-teal-700">Sign Up</Link>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden">
            <button onClick={toggleMenu}>
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Submenus */}
      {activeCategory && (
        <div className="hidden md:flex flex-col items-center bg-white shadow-sm text-gray-700 font-semibold text-sm py-4">
          <div className="flex gap-8">
            {categories.find((cat) => cat.id === activeCategory)?.subcategories.map((sub) => (
              <div
                key={sub.id}
                className="relative group"
                onMouseEnter={() => setHoveredSubCategory(sub.id)}
                onMouseLeave={() => setHoveredSubCategory(null)}
              >
                <button className="uppercase hover:text-teal-500">
                  {sub.name} ▾
                </button>
                {hoveredSubCategory === sub.id && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg p-4">
                    {sub.innerCategories.map((inner) => (
                      <a key={inner.id} href="#" className="block py-1 hover:text-teal-500 text-sm">
                        {inner.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-white shadow-inner px-4 py-6 space-y-4 text-gray-800 font-semibold text-sm">
          {categories.map((cat) => (
            <div key={cat.id}>
              <button
                className="w-full text-left uppercase hover:text-teal-500"
                onClick={() => setActiveCategory((prev) => (prev === cat.id ? null : cat.id))}
              >
                {cat.name}
              </button>
              {activeCategory === cat.id &&
                cat.subcategories.map((sub) => (
                  <div key={sub.id} className="pl-4 mt-2">
                    <p className="font-bold">{sub.name}</p>
                    <ul className="pl-4">
                      {sub.innerCategories.map((inner) => (
                        <li key={inner.id} className="text-gray-600">{inner.name}</li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </header>
  );
};

export default Header;
