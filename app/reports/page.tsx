/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays gym management reports.
 * It retrieves statistics from the reports REST API.
 * It displays attendance, membership, and payment information.
 * Administrators can refresh reports to retrieve updated data.
 * Loading and error messages provide feedback to the user.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type Reports = {
  attendance: {
    total: number;
    checkedIn: number;
    completed: number;
  };

  revenue: {
    paid: number;
    pending: number;
    total: number;
    paidMemberships: number;
    pendingMemberships: number;
  };

  memberships: {
    total: number;
    active: number;
    expired: number;
    upcoming: number;
  };
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Reports | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/reports", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load reports.");
      }

      setReports(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
    }).format(amount);
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 text-gray-900">

        {/* Page heading */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Reports
            </h1>

            <p className="mt-2 text-gray-500">
              Monitor gym performance and membership statistics
            </p>
          </div>

          <button
            onClick={loadReports}
            disabled={loading}
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white cursor-pointer hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Reports"}
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">
            Loading reports...
          </p>
        ) : reports && !error ? (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

              {/* Attendance Report */}
              <div className="rounded-3xl bg-white p-8 shadow-lg">
                <div className="text-4xl">📋</div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  Attendance Report
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Gym visits and check-ins
                </p>

                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-blue-50 p-4">
                    <p className="text-gray-600">
                      Total Check-ins
                    </p>

                    <h3 className="text-3xl font-bold text-blue-700">
                      {reports.attendance.total}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-green-50 p-4">
                    <p className="text-gray-600">
                      Currently Checked In
                    </p>

                    <h3 className="text-3xl font-bold text-green-700">
                      {reports.attendance.checkedIn}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-gray-100 p-4">
                    <p className="text-gray-600">
                      Completed Visits
                    </p>

                    <h3 className="text-3xl font-bold text-gray-900">
                      {reports.attendance.completed}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Revenue Report */}
              <div className="rounded-3xl bg-white p-8 shadow-lg">
                <div className="text-4xl">💰</div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  Revenue Report
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Estimated membership revenue
                </p>

                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-green-50 p-4">
                    <p className="text-gray-600">
                      Paid Memberships
                    </p>

                    <h3 className="text-3xl font-bold text-green-700">
                      {formatCurrency(reports.revenue.paid)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {reports.revenue.paidMemberships} paid records
                    </p>
                  </div>

                  <div className="rounded-xl bg-yellow-50 p-4">
                    <p className="text-gray-600">
                      Pending Payments
                    </p>

                    <h3 className="text-3xl font-bold text-yellow-700">
                      {formatCurrency(reports.revenue.pending)}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {reports.revenue.pendingMemberships} pending records
                    </p>
                  </div>

                  <div className="rounded-xl bg-violet-50 p-4">
                    <p className="text-gray-600">
                      Total Membership Value
                    </p>

                    <h3 className="text-3xl font-bold text-violet-700">
                      {formatCurrency(reports.revenue.total)}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Membership Report */}
              <div className="rounded-3xl bg-white p-8 shadow-lg">
                <div className="text-4xl">👥</div>

                <h2 className="mt-4 text-xl font-bold text-gray-900">
                  Membership Report
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Membership status and activity
                </p>

                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-blue-50 p-4">
                    <p className="text-gray-600">
                      Total Memberships
                    </p>

                    <h3 className="text-3xl font-bold text-blue-700">
                      {reports.memberships.total}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-green-50 p-4">
                    <p className="text-gray-600">
                      Active Memberships
                    </p>

                    <h3 className="text-3xl font-bold text-green-700">
                      {reports.memberships.active}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-red-50 p-4">
                    <p className="text-gray-600">
                      Expired Memberships
                    </p>

                    <h3 className="text-3xl font-bold text-red-700">
                      {reports.memberships.expired}
                    </h3>
                  </div>

                  <div className="rounded-xl bg-yellow-50 p-4">
                    <p className="text-gray-600">
                      Upcoming Memberships
                    </p>

                    <h3 className="text-3xl font-bold text-yellow-700">
                      {reports.memberships.upcoming}
                    </h3>
                  </div>
                </div>
              </div>

            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-500">
                Reports are generated from database records.
                Revenue estimates use current membership plan
                prices and recorded payment statuses.
                Store sales are not included.
              </p>
            </div>
          </>
        ) : null}

      </div>
    </DashboardLayout>
  );
}