/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page displays the authenticated user's profile information.
 * Users can edit their full name and email address.
 * The page communicates with the authentication REST API.
 * Changes are validated and saved through the backend.
 * Success and error messages provide feedback to the user.
 */

"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";

type User = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadProfile() {
    try {
      const response = await fetch("/api/auth/me", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Unable to load profile.");
      }

      const data = await response.json();
      const currentUser = data.user;

      if (!currentUser) {
        throw new Error("User profile not found.");
      }

      setUser(currentUser);
      setFullName(currentUser.fullName ?? "");
      setEmail(currentUser.email ?? "");

      return true;
    } catch {
      setError("Unable to load user profile.");
      return false;
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfile();
  }, []);

  function startEditing() {
    if (!user) return;

    setFullName(user.fullName ?? "");
    setEmail(user.email ?? "");
    setError("");
    setSuccess("");
    setEditing(true);
  }

  function cancelEditing() {
    if (!user) return;

    setFullName(user.fullName ?? "");
    setEmail(user.email ?? "");
    setEditing(false);
    setError("");
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!fullName.trim() || !email.trim()) {
      setError("Name and email are required.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        await loadProfile();

        throw new Error(
          data.error || "Unable to update profile."
        );
      }

      const refreshed = await loadProfile();

      setEditing(false);

      setSuccess(
        refreshed
          ? data.message || "Profile updated successfully."
          : "Profile saved. Refresh the page to reload your information."
      );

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
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-lg p-10">

          {loading ? (
            <p className="text-gray-600">
              Loading profile...
            </p>
          ) : user ? (
            <>
              <div className="flex justify-between items-start">
                <div className="w-24 h-24 rounded-full bg-violet-600 text-white text-4xl flex items-center justify-center">
                  {user.fullName?.charAt(0).toUpperCase() || "U"}
                </div>

                {!editing && (
                  <button
                    onClick={startEditing}
                    className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-3 rounded-xl cursor-pointer transition"
                  >
                    Edit Profile
                  </button>
                )}
              </div>

              <h1 className="mt-6 text-4xl font-bold text-gray-900">
                {user.fullName || "User"}
              </h1>

              <p className="mt-2 text-gray-500">
                {user.role === "admin"
                  ? "Administrator"
                  : "Member"}
              </p>

              {success && (
                <div className="mt-6 bg-green-100 text-green-700 p-4 rounded-xl">
                  {success}
                </div>
              )}

              {error && (
                <div className="mt-6 bg-red-100 text-red-700 p-4 rounded-xl">
                  {error}
                </div>
              )}

              <div className="mt-8 border-t border-gray-200 pt-6">
                <h2 className="text-xl font-semibold text-gray-900">
                  Account Information
                </h2>

                <form onSubmit={saveProfile}>
                  <div className="mt-6">
                    <label
                      htmlFor="fullName"
                      className="block text-gray-500 mb-2"
                    >
                      Full Name
                    </label>

                    {editing ? (
                      <input
                        id="fullName"
                        type="text"
                        value={fullName ?? ""}
                        onChange={(e) =>
                          setFullName(e.target.value)
                        }
                        required
                        disabled={saving}
                        className="w-full border border-gray-300 rounded-xl p-3 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    ) : (
                      <p className="font-medium text-gray-900">
                        {user.fullName}
                      </p>
                    )}
                  </div>

                  <div className="mt-6">
                    <label
                      htmlFor="email"
                      className="block text-gray-500 mb-2"
                    >
                      Email Address
                    </label>

                    {editing ? (
                      <>
                        <input
                          id="email"
                          type="email"
                          value={email ?? ""}
                          onChange={(e) =>
                            setEmail(e.target.value)
                          }
                          required
                          disabled={saving}
                          className="w-full border border-gray-300 rounded-xl p-3 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />

                        <p className="mt-2 text-sm text-gray-500">
                          Changing your email may require confirmation.
                        </p>
                      </>
                    ) : (
                      <p className="font-medium text-gray-900">
                        {user.email}
                      </p>
                    )}
                  </div>

                  <div className="mt-6">
                    <label className="block text-gray-500 mb-2">
                      Account Role
                    </label>

                    <span className="inline-block px-4 py-2 rounded-full bg-violet-100 text-violet-700 font-medium">
                      {user.role === "admin"
                        ? "Administrator"
                        : "Member"}
                    </span>
                  </div>

                  {editing && (
                    <div className="flex gap-3 mt-8">
                      <button
                        type="submit"
                        disabled={saving}
                        className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>

                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={saving}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </>
          ) : (
            <p className="text-red-600">{error}</p>
          )}

        </div>
      </div>
    </DashboardLayout>
  );
}