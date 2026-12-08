/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page manages gym membership plans and assignments.
 * It retrieves plans, members, and memberships through REST APIs.
 * Administrators can create, edit, and delete membership records.
 * Membership expiry dates are calculated using plan durations.
 * The output is an interactive database-connected membership page.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Plan {
  id: number;
  name: string;
  price: number;
  duration_days: number;
  description: string | null;
}

interface Member {
  id: number;
  first_name: string;
  last_name: string;
}

interface Membership {
  id: number;
  member_id: number;
  plan_id: number;
  start_date: string;
  expiry_date: string;
  payment_status: string;
}

async function apiRequest(
  url: string,
  options?: RequestInit
) {
  const response = await fetch(url, {
    cache: "no-store",
    ...options,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

export default function MembershipsPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Membership plan form.
  const [showForm, setShowForm] = useState(false);
  const [editingPlanId, setEditingPlanId] =
    useState<number | null>(null);

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");

  // Membership assignment form.
  const [showAssignment, setShowAssignment] = useState(false);
  const [editingMembershipId, setEditingMembershipId] =
    useState<number | null>(null);

  const [memberId, setMemberId] = useState("");
  const [planId, setPlanId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("pending");

  // Retrieve records from the backend.
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const userData = await apiRequest("/api/auth/me");

      setIsAdmin(userData.user.role === "admin");

      const [planData, memberData] = await Promise.all([
        apiRequest("/api/membership-plans"),
        apiRequest("/api/members"),
      ]);

      setPlans(planData);
      setMembers(memberData);

      if (userData.user.role === "admin" || memberData.length > 0) {
        const membershipData =
          await apiRequest("/api/memberships");

        setMemberships(membershipData);
      } else {
        setMemberships([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load memberships"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset the membership plan form.
  function resetPlanForm() {
    setName("");
    setPrice("");
    setDuration("");
    setDescription("");
    setEditingPlanId(null);
    setShowForm(false);
  }

  // Create or update a membership plan.
  async function savePlan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest("/api/membership-plans", {
        method: editingPlanId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingPlanId,
          name,
          price: Number(price),
          duration_days: Number(duration),
          description,
        }),
      });

      setSuccess(
        editingPlanId !== null
          ? "Plan updated successfully."
          : "Plan added successfully."
      );

      resetPlanForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save plan"
      );
    } finally {
      setSaving(false);
    }
  }

  // Populate the plan editing form.
  function editPlan(plan: Plan) {
    setEditingPlanId(plan.id);
    setName(plan.name);
    setPrice(String(plan.price));
    setDuration(String(plan.duration_days));
    setDescription(plan.description || "");
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  // Delete a membership plan.
  async function deletePlan(id: number) {
    if (!window.confirm("Delete this membership plan?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/membership-plans?id=${id}`, {
        method: "DELETE",
      });

      setSuccess("Plan deleted successfully.");

      if (editingPlanId === id) {
        resetPlanForm();
      }

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete plan"
      );
    }
  }

  // Calculate the last valid membership date.
  function calculateExpiry(selectedPlan: string, start: string) {
    const plan = plans.find(
      (item) => item.id === Number(selectedPlan)
    );

    if (!plan || !start) {
      setExpiryDate("");
      return;
    }

    const date = new Date(`${start}T00:00:00Z`);

    date.setUTCDate(
      date.getUTCDate() + plan.duration_days - 1
    );

    setExpiryDate(date.toISOString().slice(0, 10));
  }

  // Reset the membership assignment form.
  function resetAssignmentForm() {
    setMemberId("");
    setPlanId("");
    setStartDate("");
    setExpiryDate("");
    setPaymentStatus("pending");
    setEditingMembershipId(null);
    setShowAssignment(false);
  }

  // Create or update a membership assignment.
  async function saveMembership(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest("/api/memberships", {
        method:
          editingMembershipId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingMembershipId,
          member_id: Number(memberId),
          plan_id: Number(planId),
          start_date: startDate,
          expiry_date: expiryDate,
          payment_status: paymentStatus,
        }),
      });

      setSuccess(
        editingMembershipId !== null
          ? "Membership updated successfully."
          : "Membership assigned successfully."
      );

      resetAssignmentForm();
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save membership"
      );
    } finally {
      setSaving(false);
    }
  }

  // Populate the membership editing form.
  function editMembership(membership: Membership) {
    setEditingMembershipId(membership.id);
    setMemberId(String(membership.member_id));
    setPlanId(String(membership.plan_id));
    setStartDate(membership.start_date);
    setExpiryDate(membership.expiry_date);
    setPaymentStatus(membership.payment_status);
    setShowAssignment(true);
    setError("");
    setSuccess("");
  }

  // Delete a membership assignment.
  async function deleteMembership(id: number) {
    if (!window.confirm("Remove this membership?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/memberships?id=${id}`, {
        method: "DELETE",
      });

      setSuccess("Membership removed successfully.");

      if (editingMembershipId === id) {
        resetAssignmentForm();
      }

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete membership"
      );
    }
  }

  // Determine the current membership status.
  function getStatus(membership: Membership) {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Edmonton",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (membership.expiry_date < today) {
      return "Expired";
    }

    if (membership.payment_status !== "paid") {
      return "Pending Payment";
    }

    if (membership.start_date > today) {
      return "Upcoming";
    }

    return "Active";
  }

  const inputStyle =
    "rounded-xl border border-gray-300 bg-white p-3 text-black";

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Membership Plans
            </h1>

            <p className="mt-2 text-gray-500">
              {isAdmin
                ? "Manage membership packages"
                : "View available membership packages"}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                resetPlanForm();
                setShowForm(true);
                setError("");
                setSuccess("");
              }}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white"
            >
              + Add Plan
            </button>
          )}
        </div>

        {/* Messages */}
        {error && (
          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-green-100 p-4 text-green-700">
            {success}
          </div>
        )}

        {/* Membership Plan Form */}
        {showForm && isAdmin && (
          <form
            onSubmit={savePlan}
            className="rounded-3xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              {editingPlanId !== null
                ? "Edit Plan"
                : "Add Membership Plan"}
            </h2>

            <div className="grid gap-4">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Plan Name"
                required
                className={inputStyle}
              />

              <input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price ($)"
                required
                className={inputStyle}
              />

              <input
                type="number"
                min="1"
                max="36500"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="Duration in Days"
                required
                className={inputStyle}
              />

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Plan Description (Optional)"
                className={inputStyle}
              />

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-green-600 p-3 font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Plan"}
                </button>

                <button
                  type="button"
                  onClick={resetPlanForm}
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-gray-200 p-3 font-semibold text-gray-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Membership Plan Cards */}
        {loading ? (
          <p className="text-gray-600">
            Loading membership plans...
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-3xl bg-white p-8 shadow-lg"
              >
                <h2 className="text-2xl font-bold text-gray-900">
                  {plan.name}
                </h2>

                <p className="mt-3 text-4xl font-bold text-violet-700">
                  ${Number(plan.price).toFixed(2)}
                </p>

                <p className="mt-2 text-gray-500">
                  {plan.duration_days} days
                </p>

                <p className="mt-3 text-gray-600">
                  {plan.description || "Membership package"}
                </p>

                {isAdmin && (
                  <div className="mt-6 flex gap-4">
                    <button
                      onClick={() => editPlan(plan)}
                      className="cursor-pointer font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deletePlan(plan.id)}
                      className="cursor-pointer font-semibold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}

            {plans.length === 0 && (
              <p className="text-gray-500">
                No membership plans found.
              </p>
            )}
          </div>
        )}

        {/* Assigned Memberships */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {isAdmin ? "Assigned Memberships" : "My Memberships"}
            </h2>

            <p className="mt-2 text-gray-500">
              View membership dates and payment status
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                resetAssignmentForm();
                setShowAssignment(true);
                setError("");
                setSuccess("");
              }}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white"
            >
              + Assign Membership
            </button>
          )}
        </div>

        {/* Membership Assignment Form */}
        {showAssignment && isAdmin && (
          <form
            onSubmit={saveMembership}
            className="rounded-3xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              {editingMembershipId !== null
                ? "Edit Membership"
                : "Assign Membership"}
            </h2>

            <div className="grid gap-4">
              <select
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                required
                className={inputStyle}
              >
                <option value="">Select Member</option>

                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name} {member.last_name}
                  </option>
                ))}
              </select>

              <select
                value={planId}
                onChange={(e) => {
                  setPlanId(e.target.value);
                  calculateExpiry(e.target.value, startDate);
                }}
                required
                className={inputStyle}
              >
                <option value="">Select Membership Plan</option>

                {plans.map((plan) => (
                  <option key={plan.id} value={plan.id}>
                    {plan.name} - ${Number(plan.price).toFixed(2)}
                  </option>
                ))}
              </select>

              <label className="font-medium text-gray-700">
                Start Date
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  calculateExpiry(planId, e.target.value);
                }}
                required
                className={inputStyle}
              />

              <label className="font-medium text-gray-700">
                Expiry Date
              </label>

              <input
                type="date"
                value={expiryDate}
                readOnly
                required
                className={inputStyle}
              />

              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className={inputStyle}
              >
                <option value="pending">Pending Payment</option>
                <option value="paid">Paid</option>
              </select>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving || !expiryDate}
                  className="flex-1 cursor-pointer rounded-xl bg-green-600 p-3 font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Membership"}
                </button>

                <button
                  type="button"
                  onClick={resetAssignmentForm}
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-gray-200 p-3 font-semibold text-gray-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Membership Table */}
        <div className="overflow-x-auto rounded-3xl bg-white shadow-lg">
          <table className="w-full text-gray-900">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Member</th>
                <th className="p-4 text-left">Plan</th>
                <th className="p-4 text-left">Start Date</th>
                <th className="p-4 text-left">Expiry Date</th>
                <th className="p-4 text-left">Payment</th>
                <th className="p-4 text-left">Status</th>

                {isAdmin && (
                  <th className="p-4 text-left">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {memberships.map((membership) => {
                const member = members.find(
                  (item) => item.id === membership.member_id
                );

                const plan = plans.find(
                  (item) => item.id === membership.plan_id
                );

                const status = getStatus(membership);

                return (
                  <tr
                    key={membership.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="p-4">
                      {member
                        ? `${member.first_name} ${member.last_name}`
                        : "Unknown Member"}
                    </td>

                    <td className="p-4">
                      {plan?.name || "Unknown Plan"}
                    </td>

                    <td className="p-4">
                      {membership.start_date}
                    </td>

                    <td className="p-4">
                      {membership.expiry_date}
                    </td>

                    <td className="p-4">
                      <span
                        className={
                          membership.payment_status === "paid"
                            ? "font-semibold text-green-600"
                            : "font-semibold text-amber-600"
                        }
                      >
                        {membership.payment_status === "paid"
                          ? "Paid"
                          : "Pending"}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          status === "Active"
                            ? "bg-green-100 text-green-700"
                            : status === "Expired"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    {isAdmin && (
                      <td className="p-4">
                        <div className="flex gap-4">
                          <button
                            onClick={() => editMembership(membership)}
                            className="cursor-pointer font-semibold text-blue-600 hover:underline"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => deleteMembership(membership.id)}
                            className="cursor-pointer font-semibold text-red-600 hover:underline"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}

              {memberships.length === 0 && (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="p-8 text-center text-gray-500"
                  >
                    {loading
                      ? "Loading memberships..."
                      : "No memberships assigned yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}