import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import {
  doc,
  getDoc,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { toast } from "react-toastify";

const CartWishlistContext = createContext();

export const CartWishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);

  // 🔁 Realtime count listener
  useEffect(() => {
    if (!user) {
      setCartCount(0);
      setWishlistCount(0);
      return;
    }

    const cartRef = doc(db, "carts", user.uid);
    const wishlistRef = doc(db, "wishlists", user.uid);

    const cartUnsub = onSnapshot(cartRef, (snap) => {
      const items = snap.exists() ? snap.data().items || [] : [];
      setCartCount(items.length);
    });

    const wishlistUnsub = onSnapshot(wishlistRef, (snap) => {
      const items = snap.exists() ? snap.data().items || [] : [];
      setWishlistCount(items.length);
    });

    return () => {
      cartUnsub();
      wishlistUnsub();
    };
  }, [user]);

  // 🛒 Add to cart with toast
  const addToCart = async (product) => {
    if (!user) {
      toast.error("Please login to add items to your cart.");
      return;
    }

    const cartRef = doc(db, "carts", user.uid);
    const cartSnap = await getDoc(cartRef);
    const currentItems = cartSnap.exists() ? cartSnap.data().items || [] : [];

    const alreadyExists = currentItems.some(item => item.id === product.id);
    if (alreadyExists) {
      toast("Already in cart", { icon: "🛒" });
      return;
    }

    const updatedItems = [...currentItems, { ...product, quantity: 1 }];
    await setDoc(cartRef, { items: updatedItems }, { merge: true });
    toast.success("Added to cart");
  };

  // 💖 Add to wishlist with toast
  const addToWishlist = async (product) => {
    if (!user) {
      toast.error("Please login to add items to your wishlist.");
      return;
    }

    const wishlistRef = doc(db, "wishlists", user.uid);
    const wishlistSnap = await getDoc(wishlistRef);
    const currentItems = wishlistSnap.exists() ? wishlistSnap.data().items || [] : [];

    const alreadyExists = currentItems.some(item => item.id === product.id);
    if (alreadyExists) {
      toast("Already in wishlist", { icon: "💖" });
      return;
    }

    const updatedItems = [...currentItems, product];
    await setDoc(wishlistRef, { items: updatedItems }, { merge: true });
    toast.success("Added to wishlist");
  };

  return (
    <CartWishlistContext.Provider
      value={{ cartCount, wishlistCount, addToCart, addToWishlist }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
};

export const useCartWishlist = () => useContext(CartWishlistContext);
