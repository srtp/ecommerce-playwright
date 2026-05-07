"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Stats {
  orders: number;
  products: number;
  revenue: number;
  pendingOrders: number;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/orders").then((r) => {
        if (r.status === 401) { router.push("/"); return null; }
        return r.json();
      }),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([orders, products]) => {
      if (!orders) return;
      setStats({
        orders: orders.length,
        products: products.length,
        revenue: orders.reduce((s: number, o: { total: number }) => s + o.total, 0),
        pendingOrders: orders.filter((o: { status: string }) => o.status === "PENDING").length,
      });
    });
  }, [router]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8" data-testid="admin-title">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orders", value: stats?.orders ?? "—", testId: "stat-orders", color: "text-blue-600" },
          { label: "Total Products", value: stats?.products ?? "—", testId: "stat-products", color: "text-purple-600" },
          { label: "Revenue", value: stats ? `฿${stats.revenue.toLocaleString()}` : "—", testId: "stat-revenue", color: "text-green-600" },
          { label: "Pending Orders", value: stats?.pendingOrders ?? "—", testId: "stat-pending", color: "text-yellow-600" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl shadow-sm p-6">
            <p className="text-gray-500 text-sm">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`} data-testid={s.testId}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/products"
          data-testid="link-admin-products"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-gray-900 text-lg">Manage Products</h2>
          <p className="text-gray-500 text-sm mt-1">Add, edit, or remove products</p>
        </Link>
        <Link
          href="/admin/orders"
          data-testid="link-admin-orders"
          className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-gray-900 text-lg">Manage Orders</h2>
          <p className="text-gray-500 text-sm mt-1">View and update order statuses</p>
        </Link>
      </div>
    </div>
  );
}
