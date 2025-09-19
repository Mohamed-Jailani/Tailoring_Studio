import React, { useEffect, useState } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

const WishlistPage = () => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user) return;

      try {
        const wishlistRef = doc(db, 'wishlists', user.uid);
        const wishlistSnap = await getDoc(wishlistRef);
        if (wishlistSnap.exists()) {
          const data = wishlistSnap.data();
          setWishlistItems(data.items || []);
        } else {
          setWishlistItems([]);
        }
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      }
    };

    fetchWishlist();
  }, [user]);

  const removeFromWishlist = async (productId) => {
    try {
      const updatedItems = wishlistItems.filter((item) => item.id !== productId);
      await updateDoc(doc(db, 'wishlists', user.uid), { items: updatedItems });
      setWishlistItems(updatedItems);
    } catch (error) {
      console.error('Error removing item from wishlist:', error);
    }
  };

  if (!user) return <p className="text-center mt-20">Please log in to view your wishlist.</p>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-center mb-8">Your Wishlist</h1>
      {wishlistItems.length === 0 ? (
        <p className="text-center text-gray-600">Your wishlist is empty.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <div
              key={item.id}
              className="bg-white shadow-md rounded-lg p-6 flex flex-col items-center"
            >
              <img
                src={item.mainImage || '/placeholder.jpg'}
                alt={item.name}
                className="w-40 h-40 object-cover rounded-full mb-4"
              />
              <h3 className="text-xl font-semibold">{item.name}</h3>
              <p className="text-teal-600 font-bold mt-2">₹{item.price}</p>
              <button
                onClick={() => removeFromWishlist(item.id)}
                className="mt-4 bg-red-500 hover:bg-red-600 text-white py-2 px-6 rounded-full"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
