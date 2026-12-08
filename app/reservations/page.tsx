/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays and manages gym facility reservations.
 * It retrieves members and reservations through REST APIs.
 * Administrators can create and delete facility reservations.
 * The page validates input and displays operation results.
 * The output is a responsive reservation management interface.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

interface Member {
  id: number;
  first_name: string;
  last_name: string;
}

interface Reservation {
  id: number;
  member_id: number;
  member_name: string;
  facility: string;
  reservation_time: string;
  status: string;
}

const facilities = [
  "Yoga Studio",
  "Basketball Court",
  "Spin Studio",
  "Personal Training Room",
];

export default function ReservationsPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [reservations, setReservations] =
    useState<Reservation[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState("");
  const [selectedFacility, setSelectedFacility] = useState("");
  const [reservationTime, setReservationTime] = useState("");
  const [search, setSearch] = useState("");

  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Retrieve reservations and members from the backend.
  useEffect(() => {
    async function loadData() {
      try {
        const [membersResponse, reservationsResponse, userResponse] =
          await Promise.all([
            fetch("/api/members"),
            fetch("/api/reservations"),
            fetch("/api/auth/me"),
          ]);

        if (
          !membersResponse.ok ||
          !reservationsResponse.ok ||
          !userResponse.ok
        ) {
          throw new Error("Unable to load reservation data");
        }

        const membersData = await membersResponse.json();
        const reservationsData = await reservationsResponse.json();
        const userData = await userResponse.json();

        setMembers(membersData);
        setReservations(reservationsData);
        setIsAdmin(
          (userData.user?.role ?? userData.role) === "admin"
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load reservations"
        );
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Create a reservation using the REST API.
  async function reserveFacility() {
    setError("");
    setSuccess("");

    if (
      !selectedMember ||
      !selectedFacility ||
      !reservationTime
    ) {
      setError("Please complete all reservation fields.");
      return;
    }

    const scheduledTime = new Date(reservationTime);

    if (
      Number.isNaN(scheduledTime.getTime()) ||
      scheduledTime.getTime() <= Date.now()
    ) {
      setError("Please select a future date and time.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          member_id: Number(selectedMember),
          facility: selectedFacility,
          reservation_time: scheduledTime.toISOString(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to create reservation"
        );
      }

      setReservations((previous) =>
        [...previous, data].sort(
          (a, b) =>
            new Date(a.reservation_time).getTime() -
            new Date(b.reservation_time).getTime()
        )
      );

      setSelectedMember("");
      setSelectedFacility("");
      setReservationTime("");
      setShowForm(false);
      setSuccess("Reservation created successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create reservation"
      );
    } finally {
      setSaving(false);
    }
  }

  // Delete a reservation from Supabase.
  async function deleteReservation(id: number) {
    if (!confirm("Are you sure you want to delete this reservation?")) {
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const response = await fetch(
        `/api/reservations?id=${id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to delete reservation"
        );
      }

      setReservations((previous) =>
        previous.filter(
          (reservation) => reservation.id !== id
        )
      );

      setSuccess("Reservation deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete reservation"
      );
    } finally {
      setSaving(false);
    }
  }

  // Filter reservations using the search field.
  const filteredReservations = reservations.filter(
    (reservation) =>
      `${reservation.member_name} ${reservation.facility} ${reservation.status}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Reservations
            </h1>

            <p className="mt-2 text-gray-500">
              Manage facility bookings
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="cursor-pointer rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white shadow-lg"
            >
              {showForm ? "Cancel" : "+ New Reservation"}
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

        {/* Reservation Form */}
        {showForm && isAdmin && (
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <div className="grid gap-4">

              <label className="font-medium text-gray-700">
                Select Member
              </label>

              <select
                value={selectedMember}
                onChange={(e) =>
                  setSelectedMember(e.target.value)
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Member
                </option>

                {members.map((member) => (
                  <option
                    key={member.id}
                    value={member.id}
                  >
                    {member.first_name} {member.last_name}
                  </option>
                ))}
              </select>

              <label className="font-medium text-gray-700">
                Select Facility
              </label>

              <select
                value={selectedFacility}
                onChange={(e) =>
                  setSelectedFacility(e.target.value)
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Facility
                </option>

                {facilities.map((facility) => (
                  <option
                    key={facility}
                    value={facility}
                  >
                    {facility}
                  </option>
                ))}
              </select>

              <label className="font-medium text-gray-700">
                Reservation Date and Time
              </label>

              <input
                type="datetime-local"
                value={reservationTime}
                onChange={(e) =>
                  setReservationTime(e.target.value)
                }
                className="rounded-xl border p-3 text-black"
              />

              <button
                onClick={reserveFacility}
                disabled={saving}
                className="cursor-pointer rounded-xl bg-green-600 p-3 font-semibold text-white disabled:opacity-50"
              >
                {saving ? "Saving..." : "Reserve Facility"}
              </button>
            </div>
          </div>
        )}

        {/* Facility Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {facilities.map((facility) => {
            const count = reservations.filter(
              (reservation) =>
                reservation.facility === facility &&
                reservation.status === "Reserved"
            ).length;

            return (
              <div
                key={facility}
                className="rounded-3xl bg-white p-6 shadow-lg"
              >
                <h3 className="text-xl font-bold text-gray-900">
                  {facility}
                </h3>

                <p className="mt-2 text-gray-500">
                  {count} reservation(s)
                </p>

                <span className="mt-4 inline-block rounded-full bg-violet-100 px-3 py-1 text-sm font-medium text-violet-700">
                  Gym Facility
                </span>
              </div>
            );
          })}
        </div>

        {/* Search */}
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reservations..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black"
        />

        {/* Reservations Table */}
        <div className="overflow-x-auto rounded-3xl bg-white shadow-lg">
          <div className="border-b p-6">
            <h2 className="text-xl font-bold text-gray-900">
              {isAdmin ? "Reservations" : "My Reservations"}
            </h2>
          </div>

          <table className="w-full text-gray-900">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Member</th>
                <th className="p-4 text-left">Facility</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-left">Time</th>
                <th className="p-4 text-left">Status</th>

                {isAdmin && (
                  <th className="p-4 text-left">Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="p-6 text-center text-gray-500"
                  >
                    Loading reservations...
                  </td>
                </tr>
              ) : filteredReservations.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 6 : 5}
                    className="p-6 text-center text-gray-500"
                  >
                    No reservations found.
                  </td>
                </tr>
              ) : (
                filteredReservations.map((reservation) => (
                  <tr
                    key={reservation.id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">
                      {reservation.member_name}
                    </td>

                    <td className="p-4">
                      {reservation.facility}
                    </td>

                    <td className="p-4">
                      {new Date(
                        reservation.reservation_time
                      ).toLocaleDateString("en-CA")}
                    </td>

                    <td className="p-4">
                      {new Date(
                        reservation.reservation_time
                      ).toLocaleTimeString("en-CA", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-sm text-violet-700">
                        {reservation.status}
                      </span>
                    </td>

                    {isAdmin && (
                      <td className="p-4">
                        <button
                          onClick={() =>
                            deleteReservation(reservation.id)
                          }
                          disabled={saving}
                          className="cursor-pointer font-semibold text-red-600 disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}