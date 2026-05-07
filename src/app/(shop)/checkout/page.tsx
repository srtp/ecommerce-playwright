"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Step = "shipping" | "review" | "success";

interface CartItem {
  id: string;
  quantity: number;
  product: { id: string; name: string; price: number };
}

export default function CheckoutPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("shipping");
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    phone: "",
  });

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => {
        if (!data?.items?.length) router.push("/cart");
        else setItems(data.items);
      });
  }, [router]);

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  async function placeOrder() {
    setLoading(true);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        address: `${form.address}, ${form.city}`,
        phone: form.phone,
      }),
    });

    if (res.status === 401) {
      router.push("/login");
      return;
    }

    const data = await res.json();
    setLoading(false);
    setOrderId(data.id);
    setStep("success");
  }

  if (step === "success") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center" data-testid="checkout-success">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
        <p className="text-gray-500 mb-2">Order ID: <span data-testid="order-id" className="font-mono font-medium">{orderId}</span></p>
        <p className="text-gray-500 mb-8">We&apos;ll notify you when your order ships</p>
        <button
          onClick={() => router.push("/orders")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700"
          data-testid="btn-view-orders"
        >
          View My Orders
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6" data-testid="checkout-title">Checkout</h1>

      <div className="flex gap-2 mb-8">
        {(["shipping", "review"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step === s ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              {i + 1}
            </div>
            <span className="text-sm capitalize text-gray-600">{s}</span>
            {i < 1 && <span className="text-gray-300 mx-2">→</span>}
          </div>
        ))}
      </div>

      {step === "shipping" && (
        <div className="bg-white rounded-xl shadow-sm p-6" data-testid="step-shipping">
          <h2 className="font-bold text-gray-900 text-lg mb-4">Shipping Information</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "First Name", key: "firstName", testId: "input-first-name" },
              { label: "Last Name", key: "lastName", testId: "input-last-name" },
              { label: "Phone Number", key: "phone", testId: "input-phone" },
              { label: "Address", key: "address", testId: "input-address" },
              { label: "City", key: "city", testId: "input-city" },
            ].map((field) => (
              <div key={field.key} className={field.key === "address" ? "col-span-2" : ""}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                <input
                  data-testid={field.testId}
                  type="text"
                  value={form[field.key as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            ))}
          </div>
          <button
            data-testid="btn-next-review"
            onClick={() => setStep("review")}
            disabled={!form.firstName || !form.address || !form.phone}
            className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300"
          >
            Continue to Review
          </button>
        </div>
      )}

      {step === "review" && (
        <div className="bg-white rounded-xl shadow-sm p-6" data-testid="step-review">
          <h2 className="font-bold text-gray-900 text-lg mb-4">Review Your Order</h2>

          <div className="mb-6">
            <h3 className="font-medium text-gray-700 mb-2">Shipping to:</h3>
            <p className="text-gray-600">{form.firstName} {form.lastName}</p>
            <p className="text-gray-600">{form.address}, {form.city}</p>
            <p className="text-gray-600">Tel: {form.phone}</p>
          </div>

          <div className="border-t pt-4 space-y-2" data-testid="review-items">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-gray-600">
                <span>{item.product.name} × {item.quantity}</span>
                <span>฿{(item.product.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-gray-900 border-t pt-2 mt-2">
              <span>Total</span>
              <span data-testid="review-total">฿{total.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              data-testid="btn-back-shipping"
              onClick={() => setStep("shipping")}
              className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50"
            >
              Back
            </button>
            <button
              data-testid="btn-place-order"
              onClick={placeOrder}
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Placing order..." : "Place Order"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
