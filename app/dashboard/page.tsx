import DashboardLayout from "@/components/layout/DashboardLayout";

export default function DashboardPage() {
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Title */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Welcome to FlexManager Gym Management System
          </p>
        </div>

        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-violet-700 via-purple-600 to-fuchsia-500 p-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold">
            Welcome Back, Gaurab 👋
          </h2>

          <p className="mt-2 text-purple-100">
            Here's an overview of today's gym activity and membership statistics.
          </p>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
            <p className="text-sm text-gray-500">
              Total Members
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              125
            </h3>

            <p className="mt-2 text-sm text-green-600">
              +12 this month
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
            <p className="text-sm text-gray-500">
              Attendance Today
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              87
            </h3>

            <p className="mt-2 text-sm text-green-600">
              +5% from yesterday
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
            <p className="text-sm text-gray-500">
              Reservations
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              21
            </h3>

            <p className="mt-2 text-sm text-blue-600">
              Active bookings
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl">
            <p className="text-sm text-gray-500">
              Monthly Revenue
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              $4,250
            </h3>

            <p className="mt-2 text-sm text-green-600">
              Revenue growth
            </p>
          </div>
        </div>

        {/* Future Chart Area */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="mb-4 text-xl font-semibold text-gray-900">
              Attendance Overview
            </h3>

            <div className="flex h-64 items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 text-gray-400">
              Chart Coming Soon
            </div>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="mb-4 text-xl font-semibold text-gray-900">
              Recent Activity
            </h3>

            <div className="space-y-4">
              <div className="rounded-xl bg-gray-50 p-4">
                Member John checked in
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                Sarah renewed membership
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                Basketball court reserved
              </div>

              <div className="rounded-xl bg-gray-50 p-4">
                Protein purchase recorded
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}