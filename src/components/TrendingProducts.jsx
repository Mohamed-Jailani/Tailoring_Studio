import React, { useEffect, useRef, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { getAuth } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Autoplay, EffectCube } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-cube";

import { useCartWishlist } from "../context/CartWishlistContext";
import { Heart, ShoppingCart, Share2 } from "lucide-react";

const TrendingProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 640);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);

  const navigate = useNavigate();
  const auth = getAuth();
  const user = auth.currentUser;
  const swiperRef = useRef(null);

  const { addToCart, addToWishlist } = useCartWishlist();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const fetchTrendingProducts = async () => {
      try {
        const q = query(
          collection(db, "products"),
          where("isTrending", "==", true)
        );
        const querySnapshot = await getDocs(q);
        const trendingItems = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProducts(trendingItems);
      } catch (error) {
        console.error("Error fetching trending products:", error);
      } finally {
        setLoading(false);
      }
    };

    const fetchUserItems = async () => {
      if (!user) return;
      const cartSnap = await getDoc(doc(db, "carts", user.uid));
      const wishlistSnap = await getDoc(doc(db, "wishlists", user.uid));

      setCartItems(cartSnap.exists() ? cartSnap.data().items || [] : []);
      setWishlistItems(
        wishlistSnap.exists() ? wishlistSnap.data().items || [] : []
      );
    };

    fetchTrendingProducts();
    fetchUserItems();
  }, [user]);

  const handleShopNow = (id) => navigate(`/product/${id}`);

  const handleAddToCart = async (product) => {
    if (!user) return toast.warning("Please log in to add to cart.");
    await addToCart(product);
    setCartItems((prev) => [...prev, product]);
  };

  const handleAddToWishlist = async (product) => {
    if (!user) return toast.warning("Please log in to add to wishlist.");
    await addToWishlist(product);
    setWishlistItems((prev) => [...prev, product]);
  };

  const handleShare = async (product) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          url: `${window.location.origin}/product/${product.id}`,
        });
      } catch (err) {
        console.error("Share failed:", err);
      }
    } else {
      toast.info("Sharing not supported in this browser.");
    }
  };

  const isInCart = (productId) =>
    cartItems.some((item) => item.id === productId);
  const isInWishlist = (productId) =>
    wishlistItems.some((item) => item.id === productId);

  const SkeletonCard = () => (
    <div className="bg-white shadow-md rounded-lg p-6 flex flex-col items-center animate-pulse">
      <div className="w-48 h-48 bg-gray-200 rounded-full mb-4"></div>
      <div className="h-4 w-32 bg-gray-200 rounded mb-2"></div>
      <div className="h-4 w-20 bg-gray-200 rounded mb-4"></div>
      <div className="h-8 w-24 bg-gray-200 rounded mb-2"></div>
      <div className="flex gap-4 mt-2">
        <div className="h-8 w-20 bg-gray-200 rounded"></div>
        <div className="h-8 w-20 bg-gray-200 rounded"></div>
      </div>
    </div>
  );

  return (
    <section className="py-12 bg-gray-50" data-aos="fade-up">
      <div className="max-w-7xl mx-auto text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800">Trending Products</h2>
        <p className="text-gray-500 mt-2">Explore our best-Trending designs</p>
      </div>

      <div className="max-w-6xl mx-auto px-4">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : (
          <Swiper
            modules={[Navigation, Pagination, Autoplay, EffectCube]}
            loop={true}
            spaceBetween={30}
            autoplay={{ delay: 2500, disableOnInteraction: false }}
            effect={isMobile ? "cube" : undefined}
            breakpoints={{
              0: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 4 },
            }}
            onSwiper={(swiper) => (swiperRef.current = swiper)}
          >
            {products.map((product) => (
              <SwiperSlide
                key={product.id}
                onMouseEnter={() => swiperRef.current?.autoplay.stop()}
                onMouseLeave={() => swiperRef.current?.autoplay.start()}
              >
                <div className="group bg-white shadow-md rounded-lg p-6 flex flex-col items-center hover:scale-105 transition-transform duration-300 relative">
                  <img
                    src={product.mainImage || "/placeholder.jpg"}
                    alt={product.name}
                    className="w-48 h-48 object-cover rounded-full mb-4"
                  />
                  <h3
                    className="text-xl font-semibold text-gray-800 truncate max-w-[200px]"
                    title={product.name}
                  >
                    {product.name}
                  </h3>

                  <div className="flex items-center mt-2">
                    <p className="text-teal-600 font-bold mt-2">
                      ₹
                      {Math.round(
                        product.price ??
                          (product.variants?.length
                            ? Math.min(
                                ...product.variants.map((v) => v.price || 0)
                              )
                            : 0)
                      )}
                      <span className="text-gray-800 ml-2 line-through">
                        ₹
                        {Math.round(
                          product.mrp ??
                            (product.variants?.length
                              ? Math.max(
                                  ...product.variants.map((v) => v.mrp || 0)
                                )
                              : 0)
                        )}
                      </span>
                    </p>
                    <p className="font-bold mt-2 ml-2 text-orange-500">
                      (
                      {Math.round(
                        product.offer ??
                          (product.variants?.length
                            ? product.variants[0].offer || 0
                            : 0)
                      )}
                      %)
                    </p>
                  </div>

                  <button
                    className="mt-4 theme-color hover:bg-teal-600 text-white py-2 px-6 rounded-full transition"
                    onClick={() => handleShopNow(product.id)}
                  >
                    Shop Now
                  </button>

                  {/* Icons on hover */}
                  <div
                    className={`absolute top-4 flex flex-col gap-3 opacity-0 group-hover:opacity-100 transition ${
                      isMobile ? "right-4" : "right-1"
                    }`}
                  >
                    <button
                      onClick={() => handleAddToWishlist(product)}
                      className="text-white  p-2 "
                      title="Add to Wishlist"
                    >
                      <Heart
                        size={20}
                        className={
                          isInWishlist(product.id)
                            ? "text-red-500"
                            : "text-gray-400"
                        }
                        fill={isInWishlist(product.id) ? "red" : "none"}
                      />
                    </button>
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="text-white  p-2 "
                      title="Add to Cart"
                    >
                      <ShoppingCart
                        size={20}
                        className={
                          isInCart(product.id)
                            ? "text-blue-500"
                            : "text-gray-400"
                        }
                        fill={isInCart(product.id) ? "blue" : "none"}
                      />
                    </button>
                    <button
                      onClick={() => handleShare(product)}
                      className="text-white  p-2 "
                      title="Share"
                    >
                      <Share2 size={20} className="text-gray-500" />
                    </button>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
};

export default TrendingProducts;
