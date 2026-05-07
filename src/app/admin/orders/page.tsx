"use client";

import { useEffect, useState } from "react";

interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
  user: { name: string; email: string };
  items: { id: string; quantity: number; product: { name: string } }[];
}

const STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  PROCESSING: "bg-blue-100 text-blue-700",
  SHIPPED: "bg-purple-100 text-purple-700",
  DELIVERED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadOrders() {
    const data = await fetch("/api/admin/orders").then((r) => r.json());
    setOrders(data);
    setLoading(false);
  }

  useEffect(() => { loadOrders(); }, []);

  async function updateStatus(id: string, status: string) {
    await fetch("/api/admin/orders", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadOrders();
  }

  if (loading) return <div className="text-center py-16 text-gray-400" data-testid="loading">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="admin-orders-title">
        All Orders
      </h1>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden" data-testid="orders-table">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              {["Order ID", "Customer", "Items", "Total", "Status", "Date", "Action"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-sm font-semibold text-gray-600">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr key={order.id} data-testid="order-row">
                <td className="px-4 py-3 font-mono text-sm text-gray-500" data-testid="order-row-id">
                  #{order.id.slice(0, 8)}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 text-sm">{order.user.name}</p>
                  <p className="text-gray-400 text-xs">{order.user.email}</p>
                </td>
                <td className="px-4 py-3 text-gray-600 text-sm">
                  {order.items.map((i) => `${i.product.name} ×${i.quantity}`).join(", ")}
                </td>
                <td className="px-4 py-3 font-bold text-blue-600">฿{order.total.toLocaleString()}</td>
                <td className="px-4 py-3">
                  <span
                    data-testid="order-status-badge"
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[order.status]}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500 text-sm">
                  {new Date(order.createdAt).toLocaleDateString("th-TH")}
                </td>
                <td className="px-4 py-3">
                  <select
                    data-testid="select-order-status"
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
