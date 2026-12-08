"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const memberList = [
  "Sarah Johnson",
  "Dad",
  "Juan",
];

const initialAttendance = [
  {
    id: 1,
    member: "Sarah Johnson",
    date: new Date().toLocaleDateString(),
    checkIn: "08:30 AM",
    checkOut: "-",
    status: "Checked In",
  },
];

export default function AttendancePage() {
  const [attendance, setAttendance] =
    useState(initialAttendance);

  const [selectedMember, setSelectedMember] =
    useState("");

  function checkInMember() {
    if (!selectedMember) return;

    const newRecord = {
      id: Date.now(),
      member: selectedMember,
      date: new Date().toLocaleDateString(),
      checkIn: new Date().toLocaleTimeString(),
      checkOut: "-",
      status: "Checked In",
    };

    setAttendance([
      ...attendance,
      newRecord,
    ]);

    setSelectedMember("");
  }

  function checkOutMember(id: number) {
    setAttendance(
      attendance.map((record) =>
        record.id === id
          ? {
              ...record,
              checkOut:
                new Date().toLocaleTimeString(),
              status: "Checked Out",
            }
          : record
      )
    );
  }

  function deleteAttendance(id: number) {
    setAttendance(
      attendance.filter(
        (record) => record.id !== id
      )
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Attendance
          </h1>

          <p className="mt-2 text-gray-500">
            Track member attendance and check-outs
          </p>
        </div>

        {/* Stats */}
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
              {
                attendance.filter(
                  (record) =>
                    record.status ===
                    "Checked In"
                ).length
              }
            </h2>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <p className="text-gray-500">
              Checked Out
            </p>

            <h2 className="text-4xl font-bold text-blue-600">
              {
                attendance.filter(
                  (record) =>
                    record.status ===
                    "Checked Out"
                ).length
              }
            </h2>
          </div>
        </div>

        {/* Check In */}
        <div className="rounded-3xl bg-white p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-bold text-gray-900">
            Member Check-In
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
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

              {memberList.map(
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

            <button
              onClick={checkInMember}
              className="rounded-xl bg-green-600 p-3 font-semibold text-white"
            >
              Check In
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-lg">
          <table className="w-full">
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

                <th className="p-4 text-left">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {attendance.map(
                (record) => (
                  <tr
                    key={record.id}
                    className="border-t"
                  >
                    <td className="p-4">
                      {record.member}
                    </td>

                    <td className="p-4">
                      {record.date}
                    </td>

                    <td className="p-4">
                      {record.checkIn}
                    </td>

                    <td className="p-4">
                      {record.checkOut}
                    </td>

                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-sm ${
                          record.status ===
                          "Checked In"
                            ? "bg-green-100 text-green-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td className="p-4 flex gap-4">
                      {record.status ===
                        "Checked In" && (
                        <button
                          onClick={() =>
                            checkOutMember(
                              record.id
                            )
                          }
                          className="font-semibold text-blue-600"
                        >
                          Check Out
                        </button>
                      )}

                      <button
                        onClick={() =>
                          deleteAttendance(
                            record.id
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