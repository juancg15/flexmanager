import DashboardLayout from "@/components/layout/DashboardLayout";

const inventory = [
  {
    id: 1,
    product: "Whey Protein",
    category: "Protein",
    stock: 34,
    status: "In Stock",
    updated: "Dec 7, 2026",
  },
  {
    id: 2,
    product: "Creatine",
    category: "Supplement",
    stock: 22,
    status: "In Stock",
    updated: "Dec 7, 2026",
  },
  {
    id: 3,
    product: "Pre-Workout",
    category: "Supplement",
    stock: 8,
    status: "Low Stock",
    updated: "Dec 6, 2026",
  },
  {
    id: 4,
    product: "Gym Gloves",
    category: "Accessories",
    stock: 0,
    status: "Out of Stock",
    updated: "Dec 5, 2026",
  },
  {
    id: 5,
    product: "Shaker Bottle",
    category: "Accessories",
    stock: 50,
    status: "In Stock",
    updated: "Dec 7, 2026",
  },
];

export default function InventoryPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Inventory
            </h1>

            <p className="mt-2 text-gray-500">
              Monitor stock levels and manage products
            </p>
          </div>

          <button className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold shadow-lg hover:opacity-90">
            + Add Inventory
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Total Products</p>
            <h2 className="mt-2 text-4xl font-bold text-gray-900">
              5
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Low Stock Items</p>
            <h2 className="mt-2 text-4xl font-bold text-yellow-600">
              1
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">Out of Stock</p>
            <h2 className="mt-2 text-4xl font-bold text-red-600">
              1
            </h2>
          </div>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search inventory..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-gray-900 shadow-sm placeholder:text-gray-400"
        />

        {/* Inventory Table */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Product</th>
                <th className="p-4 text-left">Category</th>
                <th className="p-4 text-left">Stock</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Last Updated</th>
                <th className="p-4 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {inventory.map((item) => (
                <tr
                  key={item.id}
                  className="border-t hover:bg-gray-50"
                >
                  <td className="p-4 font-medium text-gray-900">
                    {item.product}
                  </td>

                  <td className="p-4 text-gray-600">
                    {item.category}
                  </td>

                  <td className="p-4 text-gray-600">
                    {item.stock}
                  </td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-medium ${
                        item.status === "In Stock"
                          ? "bg-green-100 text-green-700"
                          : item.status === "Low Stock"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="p-4 text-gray-600">
                    {item.updated}
                  </td>

                  <td className="p-4">
                    <button className="font-semibold text-violet-600 hover:text-violet-800">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}