/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page provides gym member management functionality.
 * It retrieves member and membership records through REST APIs.
 * Administrators can create, update, and delete members.
 * Search functionality filters the retrieved member records.
 * The output is an interactive database-connected members page.
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import MemberTable, {
  type Member,
} from "@/components/members/MemberTable";

interface DatabaseMember {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
}

interface Membership {
  id: number;
  member_id: number;
  start_date: string;
  expiry_date: string;
  payment_status: string;
  membership_plans: {
    name: string;
  } | null;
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

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve real member and membership records.
  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const userData = await apiRequest("/api/auth/me");

      setIsAdmin(userData.user.role === "admin");

      const memberData: DatabaseMember[] =
        await apiRequest("/api/members");

      let membershipData: Membership[] = [];

      if (memberData.length > 0) {
        membershipData = await apiRequest("/api/memberships");
      }

      const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Edmonton",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());

      const formattedMembers = memberData.map((member) => {
        const records = membershipData
          .filter((item) => item.member_id === member.id)
          .sort((a, b) =>
            b.expiry_date.localeCompare(a.expiry_date)
          );

        const activeMembership = records.find(
          (item) =>
            item.start_date <= today &&
            item.expiry_date >= today &&
            item.payment_status === "paid"
        );

        const membership = activeMembership || records[0];

        let status = "No Membership";

        if (membership) {
          if (membership.expiry_date < today) {
            status = "Expired";
          } else if (membership.payment_status !== "paid") {
            status = "Pending Payment";
          } else if (membership.start_date > today) {
            status = "Upcoming";
          } else {
            status = "Active";
          }
        }

        return {
          ...member,
          plan: membership?.membership_plans?.name || "None",
          status,
        };
      });

      setMembers(formattedMembers);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve members"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  // Reset the member form.
  function resetForm() {
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setEditingId(null);
    setShowForm(false);
  }

  // Create or update a member.
  async function saveMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest("/api/members", {
        method: editingId !== null ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId,
          first_name: firstName,
          last_name: lastName,
          email,
          phone,
        }),
      });

      setSuccess(
        editingId !== null
          ? "Member updated successfully."
          : "Member added successfully."
      );

      resetForm();
      await loadMembers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save member"
      );
    } finally {
      setSaving(false);
    }
  }

  // Populate the form for editing.
  function editMember(member: Member) {
    setEditingId(member.id);
    setFirstName(member.first_name);
    setLastName(member.last_name);
    setEmail(member.email);
    setPhone(member.phone || "");
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  // Delete a member from the database.
  async function deleteMember(id: number) {
    const confirmed = window.confirm(
      "Delete this member? Related memberships, attendance and other member records may also be permanently deleted."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/members?id=${id}`, {
        method: "DELETE",
      });

      setSuccess("Member deleted successfully.");

      if (editingId === id) {
        resetForm();
      }

      await loadMembers();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete member"
      );
    }
  }

  // Filter members using the search field.
  const filteredMembers = members.filter((member) =>
    `${member.first_name} ${member.last_name} ${member.email} ${member.phone || ""} ${member.plan} ${member.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Members
            </h1>

            <p className="mt-2 text-gray-500">
              {isAdmin
                ? "Manage all gym members"
                : "View your member information"}
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => {
                resetForm();
                setShowForm(true);
                setError("");
                setSuccess("");
              }}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white shadow-lg"
            >
              + Add Member
            </button>
          )}
        </div>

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

        {showForm && isAdmin && (
          <form
            onSubmit={saveMember}
            className="rounded-3xl bg-white p-6 shadow-lg"
          >
            <h2 className="mb-4 text-xl font-bold text-gray-900">
              {editingId !== null
                ? "Edit Member"
                : "Add Member"}
            </h2>

            <div className="grid gap-4">
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First Name"
                required
                className="rounded-xl border border-gray-300 bg-white p-3 text-black"
              />

              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last Name"
                required
                className="rounded-xl border border-gray-300 bg-white p-3 text-black"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                required
                className="rounded-xl border border-gray-300 bg-white p-3 text-black"
              />

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number (Optional)"
                className="rounded-xl border border-gray-300 bg-white p-3 text-black"
              />

              <p className="text-sm text-gray-500">
                Membership plans are assigned through the
                Memberships page.
              </p>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-green-600 p-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Member"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="flex-1 cursor-pointer rounded-xl bg-gray-200 p-3 font-semibold text-gray-800"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search members..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black"
        />

        {loading ? (
          <p className="text-gray-600">Loading members...</p>
        ) : (
          <MemberTable
            members={filteredMembers}
            onDelete={deleteMember}
            onEdit={editMember}
            isAdmin={isAdmin}
          />
        )}
      </div>
    </DashboardLayout>
  );
}