"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

const initialPlans = [
  {
    id: 1,
    name: "Basic",
    price: "$29.99",
    duration: "1 Month",
  },
  {
    id: 2,
    name: "Premium",
    price: "$49.99",
    duration: "1 Month",
  },
  {
    id: 3,
    name: "Annual",
    price: "$499.99",
    duration: "12 Months",
  },
];

export default function MembershipsPage() {
  const [plans, setPlans] =
    useState(initialPlans);

  const [showForm, setShowForm] =
    useState(false);

  const [name, setName] =
    useState("");

  const [price, setPrice] =
    useState("");

  const [duration, setDuration] =
    useState("");

  function addPlan() {
    if (
      !name ||
      !price ||
      !duration
    )
      return;

    const newPlan = {
      id: Date.now(),
      name,
      price,
      duration,
    };

    setPlans([
      ...plans,
      newPlan,
    ]);

    setName("");
    setPrice("");
    setDuration("");

    setShowForm(false);
  }

  function deletePlan(
    id: number
  ) {
    setPlans(
      plans.filter(
        (plan) => plan.id !== id
      )
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">
              Membership Plans
            </h1>

            <p className="mt-2 text-gray-500">
              Manage membership packages
            </p>
          </div>

          <button
            onClick={() =>
              setShowForm(!showForm)
            }
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 text-white font-semibold"
          >
            + Add Plan
          </button>
        </div>

        {/* Add Plan Form */}
        {showForm && (
          <div className="bg-white rounded-3xl p-6 shadow-lg">
            <div className="grid gap-4">
              <input
                value={name}
                onChange={(e) =>
                  setName(
                    e.target.value
                  )
                }
                placeholder="Plan Name"
                className="rounded-xl border p-3 text-black"
              />

              <input
                value={price}
                onChange={(e) =>
                  setPrice(
                    e.target.value
                  )
                }
                placeholder="Price ($)"
                className="rounded-xl border p-3 text-black"
              />

              <select
                value={duration}
                onChange={(e) =>
                  setDuration(
                    e.target.value
                  )
                }
                className="rounded-xl border p-3 text-black"
              >
                <option value="">
                  Select Duration
                </option>

                <option value="1 Month">
                  1 Month
                </option>

                <option value="3 Months">
                  3 Months
                </option>

                <option value="6 Months">
                  6 Months
                </option>

                <option value="12 Months">
                  12 Months
                </option>
              </select>

              <button
                onClick={addPlan}
                className="rounded-xl bg-green-600 p-3 text-white font-semibold"
              >
                Save Plan
              </button>
            </div>
          </div>
        )}

        {/* Plans */}
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white rounded-3xl p-8 shadow-lg"
            >
              <h2 className="text-2xl font-bold text-gray-900">
                {plan.name}
              </h2>

              <p className="mt-3 text-4xl font-bold text-violet-700">
                {plan.price}
              </p>

              <p className="mt-2 text-gray-500">
                {plan.duration}
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() =>
                    alert(
                      `Edit ${plan.name}`
                    )
                  }
                  className="text-blue-600 font-semibold"
                >
                  Edit
                </button>

                <button
                  onClick={() =>
                    deletePlan(plan.id)
                  }
                  className="text-red-600 font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}