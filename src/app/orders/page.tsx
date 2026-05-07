"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  status: string;
  total: number;
  address: string;
  createdAt: string;
  items: { id: string; quantity: number; price: number; product: { name: string } }[];
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); return null; }
        return r.json();
      })
      .then((data) => { if (data) { setOrders(data); setLoading(false); } });
  }, [router]);

  if (loading) return <div className="text-center py-16 text-gray-400" data-testid="loading">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="orders-title">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-16" data-testid="orders-empty">
          <p className="text-gray-400 text-lg">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-4" data-testid="orders-list">
          {orders.map((order) => (
            <div
              key={order.id}
              data-testid="order-card"
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-mono text-sm text-gray-500" data-testid="order-id">
                    #{order.id.slice(0, 8)}
                  </span>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString("th-TH")}
                  </p>
                </div>
                <span
                  data-testid="order-status"
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[order.status] ?? "bg-gray-100 text-gray-600"}`}
                >
                  {order.status}
                </span>
              </div>

              <div className="space-y-1">
                {order.items.map((item) => (
                  <p key={item.id} className="text-gray-600 text-sm">
                    {item.product.name} × {item.quantity}
                  </p>
                ))}
              </div>

              <div className="flex justify-between items-center mt-3 pt-3 border-t">
                <span className="text-gray-500 text-sm">{order.address}</span>
                <span className="font-bold text-blue-600" data-testid="order-total">
                  ฿{order.total.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
