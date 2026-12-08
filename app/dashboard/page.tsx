import DashboardLayout from "@/components/layout/DashboardLayout";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
export const instant = false;
export default async function DashboardPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }
  const activities = [
    "✅ Member Juan added",
    "✅ Member Dad added",
    "🏀 Basketball Court Reserved",
    "💳 Premium Membership Purchased",
    "📦 Inventory Stock Updated",
  ];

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
        <div className="rounded-3xl bg-gradient-to-r from-blue-900 via-slate-800 to-amber-500 p-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold">
            Welcome Back, {user.fullName} 👋
          </h2>

          <p className="mt-2 text-slate-100">
            Overview of gym operations, memberships,
            inventory and reservations.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-sm text-gray-500">
              Total Members
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              3
            </h3>

            <p className="mt-2 text-sm text-green-600">
              Active Members
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-sm text-gray-500">
              Membership Plans
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              4
            </h3>

            <p className="mt-2 text-sm text-blue-600">
              Basic, Premium, Annual
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-sm text-gray-500">
              Reservations
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              1
            </h3>

            <p className="mt-2 text-sm text-violet-600">
              Active Booking
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-sm text-gray-500">
              Inventory Items
            </p>

            <h3 className="mt-2 text-4xl font-bold text-gray-900">
              3
            </h3>

            <p className="mt-2 text-sm text-green-600">
              Stock Available
            </p>
          </div>
        </div>

        {/* Charts + Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Attendance */}
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="mb-6 text-xl font-semibold text-gray-900">
              Weekly Attendance
            </h3>

            <div className="space-y-4 text-gray-800">
  <div>
    <p>Monday</p>
                <div className="h-3 rounded-full bg-blue-600 w-1/2" />
              </div>

              <div>
                <p>Tuesday</p>
                <div className="h-3 rounded-full bg-blue-600 w-3/4" />
              </div>

              <div>
                <p>Wednesday</p>
                <div className="h-3 rounded-full bg-blue-600 w-2/3" />
              </div>

              <div>
                <p>Thursday</p>
                <div className="h-3 rounded-full bg-blue-600 w-full" />
              </div>

              <div>
                <p>Friday</p>
                <div className="h-3 rounded-full bg-blue-600 w-4/5" />
              </div>
            </div>
          </div>

          {/* Activity */}
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="mb-6 text-xl font-semibold text-gray-900">
              Recent Activity
            </h3>

            <div className="space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity}
                  className="rounded-xl bg-slate-100 p-4 text-gray-800"
                >
                  {activity}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-3xl bg-white p-8 shadow-lg">
          <h3 className="mb-6 text-xl font-semibold text-gray-900">
            Quick Actions
          </h3>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <button className="rounded-2xl bg-violet-600 p-4 text-white">
              Add Member
            </button>

            <button className="rounded-2xl bg-blue-600 p-4 text-white">
              New Reservation
            </button>

            <button className="rounded-2xl bg-green-600 p-4 text-white">
              Add Product
            </button>

            <button className="rounded-2xl bg-amber-500 p-4 text-white">
              Add Membership
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}