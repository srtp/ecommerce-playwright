import Link from "next/link";

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <h1 className="text-5xl font-bold text-gray-900 mb-4" data-testid="hero-title">
        Welcome to ShopNext
      </h1>
      <p className="text-xl text-gray-500 mb-8" data-testid="hero-description">
        Discover amazing products at great prices
      </p>
      <Link
        href="/products"
        className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition-colors"
        data-testid="btn-shop-now"
      >
        Shop Now
      </Link>

      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: "🚚", title: "Free Shipping", desc: "On orders over ฿500" },
          { icon: "🔒", title: "Secure Payment", desc: "100% secure transactions" },
          { icon: "↩️", title: "Easy Returns", desc: "30-day return policy" },
        ].map((feature) => (
          <div key={feature.title} className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-4xl mb-3">{feature.icon}</div>
            <h3 className="font-semibold text-gray-800">{feature.title}</h3>
            <p className="text-gray-500 text-sm mt-1">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
