"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const members = [
  "John Smith",
  "Sarah Johnson",
  "Mike Brown",
];

const facilities = [
  "Yoga Studio",
  "Basketball Court",
  "Spin Studio",
  "Personal Training Room",
];

const initialReservations = [
  {
    id: 1,
    member: "John Smith",
    facility: "Yoga Studio",
    time: "5:00 PM",
    status: "Reserved",
  },
];

export default function ReservationsPage() {
  const [reservations, setReservations] =
    useState(initialReservations);

  const [showForm, setShowForm] =
    useState(false);

  const [selectedMember, setSelectedMember] =
    useState("");

  const [selectedFacility, setSelectedFacility] =
    useState("");

  function reserveFacility() {
    if (
      !selectedMember ||
      !selectedFacility
    )
      return;

    const newReservation = {
      id: Date.now(),
      member: selectedMember,
      facility: selectedFacility,
      time: new Date().toLocaleTimeString(),
      status: "Reserved",
    };

    setReservations([
      ...reservations,
      newReservation,
    ]);

    setSelectedMember("");
    setSelectedFacility("");
    setShowForm(false);
  }

  function deleteReservation(id: number) {
    setReservations(
      reservations.filter(
        (reservation) =>
          reservation.id !== id
      )
    );
  }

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

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold shadow-lg"
          >
            + New Reservation
          </button>
        </div>

        {/* Reservation Form */}
        {showForm && (
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <div className="grid gap-4">
              <select
                value={selectedMember}
                onChange={(e) =>
                  setSelectedMember(
                    e.target.value
                  )
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Member
                </option>

                {members.map(
                  (member) => (
                    <option
                      key={member}
                      value={member}
                    >
                      {member}
                    </option>
                  )
                )}
              </select>

              <select
                value={selectedFacility}
                onChange={(e) =>
                  setSelectedFacility(
                    e.target.value
                  )
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Facility
                </option>

                {facilities.map(
                  (facility) => (
                    <option
                      key={facility}
                      value={facility}
                    >
                      {facility}
                    </option>
                  )
                )}
              </select>

              <button
                onClick={
                  reserveFacility
                }
                className="rounded-xl bg-green-600 p-3 font-semibold text-white"
              >
                Reserve Facility
              </button>
            </div>
          </div>
        )}

        {/* Facility Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {facilities.map(
            (facility) => (
              <div
                key={facility}
                className="rounded-3xl bg-white p-6 shadow-lg"
              >
                <h3 className="text-xl font-bold text-gray-900">
                  {facility}
                </h3>

                <p className="mt-2 text-gray-500">
                  Available
                </p>

                <span className="mt-4 inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                  Open
                </span>
              </div>
            )
          )}
        </div>

        {/* Reservations Table */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <div className="border-b p-6">
            <h2 className="text-xl font-bold text-gray-900">
              Recent Reservations
            </h2>
          </div>

          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">
                  Member
                </th>

                <th className="p-4 text-left">
                  Facility
                </th>

                <th className="p-4 text-left">
                  Time
                </th>

                <th className="p-4 text-left">
                  Status
                </th>

                <th className="p-4 text-left">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {reservations.map(
                (reservation) => (
                  <tr
                    key={
                      reservation.id
                    }
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">
                      {
                        reservation.member
                      }
                    </td>

                    <td className="p-4">
                      {
                        reservation.facility
                      }
                    </td>

                    <td className="p-4">
                      {
                        reservation.time
                      }
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-700">
                        {
                          reservation.status
                        }
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() =>
                          deleteReservation(
                            reservation.id
                          )
                        }
                        className="font-semibold text-red-600"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}