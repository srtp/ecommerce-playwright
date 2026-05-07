"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  image: string;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then(setProduct);
  }, [id]);

  async function addToCart() {
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id, quantity }),
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (!product) {
    return <div className="text-center py-16 text-gray-400" data-testid="loading">Loading...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => router.back()}
        className="text-blue-600 hover:underline mb-6 block"
        data-testid="btn-back"
      >
        ← Back to Products
      </button>

      <div className="bg-white rounded-xl shadow-sm p-8 flex flex-col md:flex-row gap-8">
        <div className="aspect-square w-full md:w-80 bg-gray-100 rounded-xl flex items-center justify-center text-8xl">
          🛍️
        </div>

        <div className="flex-1">
          <span className="text-sm text-blue-500 font-medium uppercase tracking-wide">
            {product.category}
          </span>
          <h1 className="text-3xl font-bold text-gray-900 mt-1" data-testid="product-detail-name">
            {product.name}
          </h1>
          <p className="text-gray-500 mt-3" data-testid="product-detail-description">
            {product.description}
          </p>
          <p className="text-3xl font-bold text-blue-600 mt-4" data-testid="product-detail-price">
            ฿{product.price.toLocaleString()}
          </p>

          <div className="flex items-center gap-4 mt-6">
            <label className="text-sm font-medium text-gray-700">Quantity:</label>
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button
                data-testid="btn-decrease"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-1 text-gray-600 hover:bg-gray-100"
              >
                -
              </button>
              <span data-testid="quantity-value" className="px-4 py-1 border-x border-gray-300">
                {quantity}
              </span>
              <button
                data-testid="btn-increase"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="px-3 py-1 text-gray-600 hover:bg-gray-100"
              >
                +
              </button>
            </div>
            <span className="text-sm text-gray-500">{product.stock} available</span>
          </div>

          <button
            data-testid="btn-add-to-cart"
            onClick={addToCart}
            disabled={product.stock === 0}
            className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300"
          >
            {added ? "Added to Cart!" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}
