/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page manages gym member attendance.
 * It retrieves member and attendance information from REST APIs.
 * Administrators can check members in, check them out, and delete records.
 * Attendance statistics are calculated using actual database records.
 * The output is an interactive attendance management dashboard.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Member {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

interface AttendanceRecord {
  id: number;
  member_id: number;
  check_in: string;
  check_out: string | null;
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

export default function AttendancePage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [attendance, setAttendance] =
    useState<AttendanceRecord[]>([]);

  const [selectedMember, setSelectedMember] = useState("");
  const [search, setSearch] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve attendance and member records.
  async function loadData() {
    const [memberData, attendanceData] = await Promise.all([
      apiRequest("/api/members"),
      apiRequest("/api/attendance"),
    ]);

    setMembers(memberData);
    setAttendance(attendanceData);
  }

  // Load information when the page opens.
  useEffect(() => {
    async function initialize() {
      try {
        const profileData = await apiRequest("/api/auth/me");

        const user = profileData.user ?? profileData;

        setIsAdmin(user.role === "admin");

        await loadData();
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load attendance"
        );
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  // Retrieve a member's full name.
  function getMemberName(memberId: number) {
    const member = members.find(
      (item) => item.id === memberId
    );

    return member
      ? `${member.first_name} ${member.last_name}`
      : "Unknown Member";
  }

  // Check a member in.
  async function checkInMember() {
    if (!selectedMember || saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          member_id: Number(selectedMember),
        }),
      });

      setSelectedMember("");
      setSuccess("Member checked in successfully.");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to check in member"
      );
    } finally {
      setSaving(false);
    }
  }

  // Check a member out.
  async function checkOutMember(id: number) {
    if (saving) return;

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest("/api/attendance", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      setSuccess("Member checked out successfully.");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to check out member"
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete an attendance record.
  async function deleteAttendance(id: number) {
    if (saving) return;

    if (!window.confirm("Delete this attendance record?")) {
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await apiRequest(`/api/attendance?id=${id}`, {
        method: "DELETE",
      });

      setSuccess("Attendance record deleted successfully.");

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete attendance"
      );
    } finally {
      setSaving(false);
    }
  }

  // Format database timestamps.
  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-CA", {
      timeZone: "America/Edmonton",
    });
  }

  function formatTime(value: string | null) {
    if (!value) return "-";

    return new Date(value).toLocaleTimeString("en-CA", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "America/Edmonton",
    });
  }

  // Calculate attendance statistics.
  const checkedIn = attendance.filter(
    (record) => record.check_out === null
  ).length;

  const checkedOut = attendance.filter(
    (record) => record.check_out !== null
  ).length;

  // Prevent selection of members already checked in.
  const availableMembers = members.filter(
    (member) =>
      !attendance.some(
        (record) =>
          record.member_id === member.id &&
          record.check_out === null
      )
  );

  // Filter attendance by member name or date.
  const filteredAttendance = attendance.filter((record) => {
    const name = getMemberName(record.member_id).toLowerCase();
    const date = formatDate(record.check_in);
    const query = search.trim().toLowerCase();

    return name.includes(query) || date.includes(query);
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Attendance
          </h1>

          <p className="mt-2 text-gray-500">
            {isAdmin
              ? "Track member attendance and check-outs"
              : "View your attendance history"}
          </p>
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

        {loading ? (
          <p className="text-gray-600">
            Loading attendance...
          </p>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-3xl bg-white p-6 shadow-lg">
                <p className="text-gray-500">
                  Total Records
                </p>

                <h2 className="text-4xl font-bold text-gray-900">
                  {attendance.length}
                </h2>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-lg">
                <p className="text-gray-500">
                  Checked In
                </p>

                <h2 className="text-4xl font-bold text-green-600">
                  {checkedIn}
                </h2>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-lg">
                <p className="text-gray-500">
                  Checked Out
                </p>

                <h2 className="text-4xl font-bold text-blue-600">
                  {checkedOut}
                </h2>
              </div>
            </div>

            {/* Administrator Check-In Form */}
            {isAdmin && (
              <div className="rounded-3xl bg-white p-6 shadow-lg">
                <h2 className="mb-4 text-xl font-bold text-gray-900">
                  Member Check-In
                </h2>

                <div className="grid gap-4 md:grid-cols-2">
                  <select
                    value={selectedMember}
                    onChange={(e) =>
                      setSelectedMember(e.target.value)
                    }
                    className="rounded-xl border border-gray-300 p-3 text-black"
                  >
                    <option value="">
                      Select Member
                    </option>

                    {availableMembers.map((member) => (
                      <option
                        key={member.id}
                        value={member.id}
                      >
                        {member.first_name} {member.last_name}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={checkInMember}
                    disabled={!selectedMember || saving}
                    className="cursor-pointer rounded-xl bg-green-600 p-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Processing..." : "Check In"}
                  </button>
                </div>

                {availableMembers.length === 0 && (
                  <p className="mt-3 text-sm text-gray-500">
                    No members are currently available for check-in.
                  </p>
                )}
              </div>
            )}

            {/* Search */}
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attendance by member or date..."
              className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black placeholder:text-gray-400"
            />

            {/* Attendance Table */}
            <div className="overflow-x-auto rounded-3xl bg-white shadow-lg">
              <table className="w-full text-gray-900">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-4 text-left">
                      Member
                    </th>

                    <th className="p-4 text-left">
                      Date
                    </th>

                    <th className="p-4 text-left">
                      Check In
                    </th>

                    <th className="p-4 text-left">
                      Check Out
                    </th>

                    <th className="p-4 text-left">
                      Status
                    </th>

                    {isAdmin && (
                      <th className="p-4 text-left">
                        Actions
                      </th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {filteredAttendance.length === 0 && (
                    <tr>
                      <td
                        colSpan={isAdmin ? 6 : 5}
                        className="p-8 text-center text-gray-500"
                      >
                        No attendance records found.
                      </td>
                    </tr>
                  )}

                  {filteredAttendance.map((record) => (
                    <tr
                      key={record.id}
                      className="border-t border-gray-200 hover:bg-gray-50"
                    >
                      <td className="p-4">
                        {getMemberName(record.member_id)}
                      </td>

                      <td className="p-4">
                        {formatDate(record.check_in)}
                      </td>

                      <td className="p-4">
                        {formatTime(record.check_in)}
                      </td>

                      <td className="p-4">
                        {formatTime(record.check_out)}
                      </td>

                      <td className="p-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${
                            record.check_out === null
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {record.check_out === null
                            ? "Checked In"
                            : "Checked Out"}
                        </span>
                      </td>

                      {isAdmin && (
                        <td className="p-4">
                          <div className="flex gap-4">
                            {record.check_out === null && (
                              <button
                                onClick={() =>
                                  checkOutMember(record.id)
                                }
                                disabled={saving}
                                className="cursor-pointer whitespace-nowrap font-semibold text-blue-600 hover:underline disabled:opacity-50"
                              >
                                Check Out
                              </button>
                            )}

                            <button
                              onClick={() =>
                                deleteAttendance(record.id)
                              }
                              disabled={saving}
                              className="cursor-pointer font-semibold text-red-600 hover:underline disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}