"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface CartItem {
  id: string;
  quantity: number;
  product: { id: string; name: string; price: number; image: string };
}

interface Cart {
  id: string;
  items: CartItem[];
}

export default function CartPage() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => { setCart(data); setLoading(false); });
  }, []);

  async function removeItem(itemId: string) {
    const res = await fetch("/api/cart", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId }),
    });
    const data = await res.json();
    setCart(data);
  }

  if (loading) return <div className="text-center py-16 text-gray-400" data-testid="loading">Loading...</div>;

  const items = cart?.items ?? [];
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="cart-title">
        Shopping Cart
      </h1>

      {items.length === 0 ? (
        <div className="text-center py-16" data-testid="cart-empty">
          <p className="text-gray-400 text-lg mb-4">Your cart is empty</p>
          <Link href="/products" className="text-blue-600 hover:underline" data-testid="link-continue-shopping">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-4" data-testid="cart-items">
            {items.map((item) => (
              <div
                key={item.id}
                data-testid="cart-item"
                className="bg-white rounded-xl p-4 shadow-sm flex items-center gap-4"
              >
                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">
                  🛍️
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900" data-testid="cart-item-name">
                    {item.product.name}
                  </h3>
                  <p className="text-blue-600 font-medium" data-testid="cart-item-price">
                    ฿{item.product.price.toLocaleString()}
                  </p>
                  <p className="text-gray-500 text-sm">Qty: {item.quantity}</p>
                </div>
                <button
                  data-testid="btn-remove-item"
                  onClick={() => removeItem(item.id)}
                  className="text-red-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="w-full lg:w-72">
            <div className="bg-white rounded-xl p-6 shadow-sm" data-testid="cart-summary">
              <h2 className="font-bold text-gray-900 text-lg mb-4">Order Summary</h2>
              <div className="flex justify-between text-gray-600 mb-2">
                <span>Items ({items.length})</span>
                <span>฿{total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-lg border-t pt-3 mt-3">
                <span>Total</span>
                <span data-testid="cart-total">฿{total.toLocaleString()}</span>
              </div>
              <Link
                href="/checkout"
                data-testid="btn-checkout"
                className="block w-full mt-4 bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700"
              >
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
