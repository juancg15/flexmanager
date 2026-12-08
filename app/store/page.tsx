import DashboardLayout from "@/components/layout/DashboardLayout";

const products = [
  {
    id: 1,
    name: "Whey Protein",
    price: "$59.99",
    stock: 34,
    category: "Protein",
    image: "🥤",
  },
  {
    id: 2,
    name: "Creatine Monohydrate",
    price: "$29.99",
    stock: 22,
    category: "Supplement",
    image: "⚡",
  },
  {
    id: 3,
    name: "Pre-Workout",
    price: "$39.99",
    stock: 18,
    category: "Supplement",
    image: "🔥",
  },
  {
    id: 4,
    name: "Shaker Bottle",
    price: "$14.99",
    stock: 50,
    category: "Accessories",
    image: "🧃",
  },
  {
    id: 5,
    name: "Gym Gloves",
    price: "$24.99",
    stock: 15,
    category: "Accessories",
    image: "🧤",
  },
  {
    id: 6,
    name: "FlexManager Hoodie",
    price: "$49.99",
    stock: 9,
    category: "Merchandise",
    image: "👕",
  },
];

export default function StorePage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Store
            </h1>

            <p className="mt-2 text-gray-500">
              Supplements, accessories, and merchandise
            </p>
          </div>

          <button className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold shadow-lg hover:opacity-90">
            + Add Product
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search products..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-gray-900 shadow-sm placeholder:text-gray-400"
        />

        {/* Product Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="rounded-3xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-violet-100 text-5xl">
                {product.image}
              </div>

              <h2 className="text-xl font-bold text-gray-900">
                {product.name}
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {product.category}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <p className="text-2xl font-bold text-violet-700">
                  {product.price}
                </p>

                <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                  {product.stock} in stock
                </span>
              </div>

              <button className="mt-6 w-full rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 py-3 text-white font-semibold hover:opacity-90">
                View Product
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}