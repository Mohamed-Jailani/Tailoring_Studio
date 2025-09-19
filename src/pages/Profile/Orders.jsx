import React from "react";

const Orders = () => {
  const mockOrders = [
    {
      id: "ORD-001",
      date: "2024-04-10",
      total: "₹1,499",
      status: "Delivered",
    },
    {
      id: "ORD-002",
      date: "2024-04-15",
      total: "₹999",
      status: "Shipped",
    },
    {
      id: "ORD-003",
      date: "2024-04-18",
      total: "₹2,399",
      status: "Processing",
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-gray-800">My Orders</h2>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse border border-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2 text-left">Order ID</th>
              <th className="border p-2 text-left">Date</th>
              <th className="border p-2 text-left">Total</th>
              <th className="border p-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {mockOrders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="border p-2">{order.id}</td>
                <td className="border p-2">{order.date}</td>
                <td className="border p-2">{order.total}</td>
                <td className="border p-2">{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Orders;
