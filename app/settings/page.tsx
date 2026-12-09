/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays the gym's configuration settings.
 * Administrators can edit the gym name, email, and phone.
 * The page communicates with the settings REST API.
 * Updated information is saved permanently in the database.
 * Success and error messages provide feedback to the user.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function SettingsPage() {
  const [gymName, setGymName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  // Retrieve saved settings
  async function loadSettings() {
    setLoading(true);
    setError("");
    setLoaded(false);

    try {
      const response = await fetch("/api/settings", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to load settings."
        );
      }

      setGymName(data.gym_name ?? "");
      setEmail(data.email ?? "");
      setPhone(data.phone ?? "");
      setLoaded(true);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load settings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  // Save updated settings
  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setSuccess("");
    setError("");

    try {
      const response = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gym_name: gymName,
          email,
          phone,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save settings."
        );
      }

      setGymName(data.settings.gym_name);
      setEmail(data.settings.email);
      setPhone(data.settings.phone);

      setSuccess("Settings updated successfully.");

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-8 text-gray-900">

        <div>
          <h1 className="text-4xl font-bold text-gray-900">
            Settings
          </h1>

          <p className="mt-2 text-gray-500">
            Manage your gym information and configuration
          </p>
        </div>

        {success && (
          <div className="rounded-xl bg-green-100 p-4 text-green-700">
            {success}
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-red-100 p-4 text-red-700">
            {error}
          </div>
        )}

        <div className="rounded-3xl bg-white p-8 shadow-lg">

          <h2 className="text-2xl font-bold text-gray-900">
            General Settings
          </h2>

          <p className="mt-2 mb-8 text-gray-500">
            Update your gym's contact information.
          </p>

          {loading ? (
            <p className="text-gray-500">
              Loading settings...
            </p>
          ) : !loaded ? (
            <button
              onClick={loadSettings}
              className="rounded-xl bg-violet-600 px-5 py-3 text-white cursor-pointer"
            >
              Try Again
            </button>
          ) : (
            <form
              onSubmit={saveSettings}
              className="space-y-6"
            >

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Gym Name
                </label>

                <input
                  type="text"
                  value={gymName}
                  onChange={(e) =>
                    setGymName(e.target.value)
                  }
                  required
                  disabled={saving}
                  className="w-full border border-gray-300 rounded-2xl p-4 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Contact Email
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                  disabled={saving}
                  className="w-full border border-gray-300 rounded-2xl p-4 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  Phone Number
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value)
                  }
                  placeholder="403-555-0100"
                  disabled={saving}
                  className="w-full border border-gray-300 rounded-2xl p-4 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-6 py-3 font-semibold text-white cursor-pointer hover:opacity-90 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setSuccess("");
                    loadSettings();
                  }}
                  className="rounded-2xl bg-gray-100 px-6 py-3 font-semibold text-gray-700 cursor-pointer hover:bg-gray-200 disabled:opacity-50"
                >
                  Reset
                </button>
              </div>

            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}