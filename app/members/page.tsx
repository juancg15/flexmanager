"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import MemberTable from "@/components/members/MemberTable";

const initialMembers = [
  {
    id: 1,
    name: "John Smith",
    email: "john@email.com",
    plan: "Premium",
    status: "Active",
  },
  {
    id: 2,
    name: "Sarah Johnson",
    email: "sarah@email.com",
    plan: "Basic",
    status: "Active",
  },
  {
    id: 3,
    name: "Mike Brown",
    email: "mike@email.com",
    plan: "Student",
    status: "Expired",
  },
];

export default function MembersPage() {
  const [members, setMembers] =
    useState(initialMembers);

  const [showForm, setShowForm] =
    useState(false);

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [plan, setPlan] =
    useState("");

  function addMember() {
    if (!name || !email || !plan)
      return;

    const newMember = {
      id: Date.now(),
      name,
      email,
      plan,
      status: "Active",
    };

    setMembers([
      ...members,
      newMember,
    ]);

    setName("");
    setEmail("");
    setPlan("");

    setShowForm(false);
  }

  function deleteMember(id: number) {
    setMembers(
      members.filter(
        (member) =>
          member.id !== id
      )
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Members
            </h1>

            <p className="mt-2 text-gray-500">
              Manage all gym members
            </p>
          </div>

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 text-white font-semibold shadow-lg"
          >
            + Add Member
          </button>
        </div>

        {showForm && (
          <div className="rounded-3xl bg-white p-6 shadow-lg">
            <div className="grid gap-4">
              <input
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Full Name"
                className="rounded-xl border p-3 text-black"
              />

              <input
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                placeholder="flexmanager@gmail.com"
                className="rounded-xl border p-3 text-black"
              />

              <select
                value={plan}
                onChange={(e) =>
                  setPlan(
                    e.target.value
                  )
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Membership Plan
                </option>

                <option value="Basic">
                  Basic - $29.99/month
                </option>

                <option value="Premium">
                  Premium - $49.99/month
                </option>

                <option value="Student">
                  Student - $19.99/month
                </option>

                <option value="Annual">
                  Annual - $499/year
                </option>
              </select>

              <button
                onClick={addMember}
                className="rounded-xl bg-green-600 p-3 font-semibold text-white"
              >
                Save Member
              </button>
            </div>
          </div>
        )}

        <input
          type="text"
          placeholder="Search members..."
          className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black"
        />

        <MemberTable
          members={members}
          onDelete={deleteMember}
        />
      </div>
    </DashboardLayout>
  );
}