import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Users, ShoppingCart, Package, Layers } from "lucide-react";
import { motion } from "framer-motion";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../firebase"; // Adjust path if needed

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    orders: 0,
    products: 0,
    outOfStock: 0,
    categories: 0,
  });

  useEffect(() => {
    // Real-time listeners for each collection
    const unsubscribeUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setStats((prevStats) => ({ ...prevStats, users: snapshot.size }));
    });

    const unsubscribeOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
      setStats((prevStats) => ({ ...prevStats, orders: snapshot.size }));
    });

    const unsubscribeProducts = onSnapshot(collection(db, "products"), (snapshot) => {
      setStats((prevStats) => ({ ...prevStats, products: snapshot.size }));
    });

    const unsubscribeOutOfStock = onSnapshot(
      query(collection(db, "products"), where("stock", "==", 0)),
      (snapshot) => {
        setStats((prevStats) => ({ ...prevStats, outOfStock: snapshot.size }));
      }
    );

    const unsubscribeCategories = onSnapshot(collection(db, "categories"), (snapshot) => {
      setStats((prevStats) => ({ ...prevStats, categories: snapshot.size }));
    });

    // Cleanup listeners on component unmount
    return () => {
      unsubscribeUsers();
      unsubscribeOrders();
      unsubscribeProducts();
      unsubscribeOutOfStock();
      unsubscribeCategories();
    };
  }, []);

  const cardData = [
    {
      title: "Total Users",
      count: stats.users,
      icon: <Users className="text-teal-600 w-6 h-6" />,
    },
    {
      title: "Orders",
      count: stats.orders,
      icon: <ShoppingCart className="text-purple-600 w-6 h-6" />,
    },
    {
      title: "Products",
      count: stats.products,
      icon: <Package className="text-orange-600 w-6 h-6" />,
    },
    {
      title: "Categories",
      count: stats.categories,
      icon: <Layers className="text-blue-600 w-6 h-6" />,
    },
    {
      title: "Out of Stock",
      count: stats.outOfStock,
      icon: <Package className="text-red-600 w-6 h-6" />,
    },
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold text-gray-800">Admin Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {cardData.map((stat, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Card className="rounded-2xl shadow-md bg-white border border-gray-200">
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{stat.title}</p>
                  <h4 className="text-xl font-bold text-gray-800">{stat.count}</h4>
                </div>
                {stat.icon}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
