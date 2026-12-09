/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays the FlexManager dashboard.
 * It retrieves gym statistics from the database.
 * Independent database requests are executed concurrently.
 * Weekly attendance is calculated using actual check-in records.
 * The page displays recent records and navigation shortcuts.
 */

import DashboardLayout from "@/components/layout/DashboardLayout";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import Link from "next/link";

export const instant = false;

function getLocalDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export default async function DashboardPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Regular users cannot access administrative statistics.
  if (user.role !== "admin") {
    return (
      <DashboardLayout>
        <div className="rounded-3xl bg-white p-8 shadow-lg">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user.fullName}
          </h1>

          <p className="mt-3 text-gray-600">
            You are logged in as a gym member.
          </p>

          <Link
            href="/profile"
            className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 text-white"
          >
            View Profile
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const supabase = await createClient();

  // Determine the current calendar week.
  const today = getLocalDate(new Date());

  const monday = new Date(`${today}T12:00:00Z`);

  const dayOfWeek = monday.getUTCDay();

  monday.setUTCDate(
    monday.getUTCDate() - ((dayOfWeek + 6) % 7)
  );

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);

    date.setUTCDate(date.getUTCDate() + index);

    return {
      day: new Intl.DateTimeFormat("en-CA", {
        weekday: "long",
        timeZone: "UTC",
      }).format(date),

      date: date.toISOString().slice(0, 10),
    };
  });

  // Query a slightly wider date range to account for time zones.
  const rangeStart = new Date(monday);
  rangeStart.setUTCDate(rangeStart.getUTCDate() - 1);

  const rangeEnd = new Date(monday);
  rangeEnd.setUTCDate(rangeEnd.getUTCDate() + 8);

  // Retrieve dashboard information concurrently.
  const [
    members,
    plans,
    reservations,
    inventory,
    attendance,
    recentMembers,
    recentInventory,
  ] = await Promise.all([
    supabase
      .from("members")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("membership_plans")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("reservations")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("inventory")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("attendance")
      .select("check_in")
      .gte("check_in", rangeStart.toISOString())
      .lt("check_in", rangeEnd.toISOString()),

    supabase
      .from("members")
      .select("id, first_name, last_name, created_at")
      .order("created_at", { ascending: false })
      .limit(5),

    supabase
      .from("inventory")
      .select("id, product_name, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const hasError = [
    members,
    plans,
    reservations,
    inventory,
    attendance,
    recentMembers,
    recentInventory,
  ].some((result) => result.error);

  // Calculate attendance for each day.
  const weeklyAttendance = weekDays.map((day) => ({
    ...day,

    count: (attendance.data ?? []).filter(
      (record) =>
        getLocalDate(new Date(record.check_in)) === day.date
    ).length,
  }));

  const maxAttendance = Math.max(
    1,
    ...weeklyAttendance.map((day) => day.count)
  );

  const totalWeeklyAttendance = weeklyAttendance.reduce(
    (total, day) => total + day.count,
    0
  );

  // Build recent activity from actual database records.
  const activities = [
    ...(recentMembers.data ?? []).map((member) => ({
      id: `member-${member.id}`,
      message:
        `✅ Member ${member.first_name} ${member.last_name} added`,
      date: member.created_at,
    })),

    ...(recentInventory.data ?? []).map((item) => ({
      id: `inventory-${item.id}`,
      message:
        `📦 ${item.product_name} inventory updated`,
      date: item.updated_at,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )
    .slice(0, 5);

  const statistics = [
    {
      title: "Total Members",
      value: members.error ? "—" : members.count ?? 0,
      description: "Registered Members",
      color: "text-green-600",
    },
    {
      title: "Membership Plans",
      value: plans.error ? "—" : plans.count ?? 0,
      description: "Available Plans",
      color: "text-blue-600",
    },
    {
      title: "Reservations",
      value: reservations.error ? "—" : reservations.count ?? 0,
      description: "Total Bookings",
      color: "text-violet-600",
    },
    {
      title: "Inventory Items",
      value: inventory.error ? "—" : inventory.count ?? 0,
      description: "Registered Products",
      color: "text-green-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 text-gray-900">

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

        {hasError && (
          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            Some dashboard information could not be loaded.
            Please refresh the page.
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {statistics.map((stat) => (
            <div
              key={stat.title}
              className="rounded-3xl bg-white p-6 shadow-lg"
            >
              <p className="text-sm text-gray-500">
                {stat.title}
              </p>

              <h3 className="mt-2 text-4xl font-bold text-gray-900">
                {stat.value}
              </h3>

              <p className={`mt-2 text-sm ${stat.color}`}>
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        {/* Charts and Activity */}
        <div className="grid gap-6 lg:grid-cols-2">

          {/* Weekly Attendance */}
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="text-xl font-semibold text-gray-900">
              Weekly Attendance
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Actual gym check-ins for the current week
            </p>

            {attendance.error ? (
              <p className="mt-6 text-red-600">
                Unable to load attendance.
              </p>
            ) : (
              <>
                <div className="mt-4 mb-6 rounded-xl bg-blue-50 p-4">
                  <p className="text-sm text-gray-600">
                    Total Visits This Week
                  </p>

                  <h4 className="text-3xl font-bold text-blue-700">
                    {totalWeeklyAttendance}
                  </h4>
                </div>

                <div className="space-y-4">
                  {weeklyAttendance.map((day) => (
                    <div key={day.date}>
                      <div className="mb-2 flex justify-between">
                        <p className="text-gray-700">
                          {day.day}
                        </p>

                        <p className="font-semibold text-gray-900">
                          {day.count}
                        </p>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{
                            width:
                              `${(day.count / maxAttendance) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Recent Activity */}
          <div className="rounded-3xl bg-white p-8 shadow-lg">
            <h3 className="mb-6 text-xl font-semibold text-gray-900">
              Recent Activity
            </h3>

            {activities.length === 0 ? (
              <p className="text-gray-500">
                No recent activity available.
              </p>
            ) : (
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="rounded-xl bg-slate-100 p-4"
                  >
                    <p className="text-gray-800">
                      {activity.message}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {new Date(activity.date).toLocaleString(
                        "en-CA",
                        {
                          timeZone: "America/Edmonton",
                        }
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Quick Actions */}
        <div className="rounded-3xl bg-white p-8 shadow-lg">
          <h3 className="mb-6 text-xl font-semibold text-gray-900">
            Quick Actions
          </h3>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

            <Link
              href="/members"
              className="rounded-2xl bg-violet-600 p-4 text-center text-white hover:bg-violet-700 transition"
            >
              Manage Members
            </Link>

            <Link
              href="/reservations"
              className="rounded-2xl bg-blue-600 p-4 text-center text-white hover:bg-blue-700 transition"
            >
              Reservations
            </Link>

            <Link
              href="/store"
              className="rounded-2xl bg-green-600 p-4 text-center text-white hover:bg-green-700 transition"
            >
              Manage Products
            </Link>

            <Link
              href="/memberships"
              className="rounded-2xl bg-amber-500 p-4 text-center text-white hover:bg-amber-600 transition"
            >
              Memberships
            </Link>

          </div>
        </div>

      </div>
    </DashboardLayout>
  );
}