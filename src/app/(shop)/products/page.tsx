"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  description: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set("category", category);
    if (search) params.set("search", search);

    setLoading(true);
    fetch(`/api/products?${params}`)
      .then((r) => r.json())
      .then((data) => { setProducts(data); setLoading(false); });
  }, [category, search]);

  async function addToCart(productId: string) {
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: 1 }),
    });
    window.dispatchEvent(new Event("cart-updated"));
    alert("Added to cart!");
  }

  const categories = ["Electronics", "Clothing", "Books", "Home & Garden", "Sports"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="products-title">
        Products
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          data-testid="search-input"
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 flex-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div data-testid="loading" className="text-center py-16 text-gray-400">Loading...</div>
      ) : products.length === 0 ? (
        <div data-testid="no-products" className="text-center py-16 text-gray-400">No products found</div>
      ) : (
        <div data-testid="products-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              data-testid="product-card"
              className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <Link href={`/products/${product.id}`}>
                <div className="aspect-square bg-gray-100 flex items-center justify-center text-6xl">
                  🛍️
                </div>
              </Link>
              <div className="p-4">
                <span className="text-xs text-blue-500 font-medium uppercase tracking-wide">
                  {product.category}
                </span>
                <Link href={`/products/${product.id}`}>
                  <h2 className="font-semibold text-gray-900 mt-1 hover:text-blue-600" data-testid="product-name">
                    {product.name}
                  </h2>
                </Link>
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-lg font-bold text-blue-600" data-testid="product-price">
                    ฿{product.price.toLocaleString()}
                  </span>
                  <span className={`text-xs ${product.stock > 0 ? "text-green-500" : "text-red-500"}`}>
                    {product.stock > 0 ? `${product.stock} left` : "Out of stock"}
                  </span>
                </div>
                <button
                  data-testid="btn-add-to-cart"
                  onClick={() => addToCart(product.id)}
                  disabled={product.stock === 0}
                  className="w-full mt-3 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
