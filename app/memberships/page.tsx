import DashboardLayout from "@/components/layout/DashboardLayout";

const plans = [
  {
    id: 1,
    name: "Basic",
    price: "$29.99",
    duration: "1 Month",
  },
  {
    id: 2,
    name: "Premium",
    price: "$49.99",
    duration: "1 Month",
  },
  {
    id: 3,
    name: "Annual",
    price: "$499.99",
    duration: "12 Months",
  },
];

export default function MembershipsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Membership Plans
            </h1>

            <p className="mt-2 text-gray-500">
              Manage membership packages
            </p>
          </div>

          <button className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white font-semibold">
            + Add Plan
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-3xl p-8 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-900">
                {plan.name}
              </h2>

              <p className="mt-3 text-4xl font-bold text-violet-700">
                {plan.price}
              </p>

              <p className="mt-2 text-gray-500">
                {plan.duration}
              </p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}