"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Navbar() {
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => setCartCount(data?.items?.length ?? 0))
      .catch(() => {});

    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser({ name: data.user.name, role: data.user.role ?? "USER" });
      })
      .catch(() => {});
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    setUser(null);
    window.location.href = "/";
  }

  return (
    <nav data-testid="navbar" className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-blue-600" data-testid="logo">
          ShopNext
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/products" className="text-gray-600 hover:text-blue-600 text-sm" data-testid="nav-products">
            Products
          </Link>

          {user ? (
            <>
              <Link href="/orders" className="text-gray-600 hover:text-blue-600 text-sm" data-testid="nav-orders">
                My Orders
              </Link>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="text-gray-600 hover:text-blue-600 text-sm" data-testid="nav-admin">
                  Admin
                </Link>
              )}
              <span className="text-sm text-gray-500" data-testid="nav-user">{user.name}</span>
              <button
                onClick={handleSignOut}
                className="text-sm text-red-500 hover:text-red-700"
                data-testid="btn-signout"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-gray-600 hover:text-blue-600 text-sm" data-testid="nav-login">
                Login
              </Link>
              <Link href="/register" className="text-gray-600 hover:text-blue-600 text-sm" data-testid="nav-register">
                Register
              </Link>
            </>
          )}

          <Link href="/cart" className="relative" data-testid="nav-cart">
            <span className="text-2xl">🛒</span>
            {cartCount > 0 && (
              <span
                data-testid="cart-count"
                className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}
