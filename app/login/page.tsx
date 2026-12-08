"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.error || "Login failed"
        );
        return;
      }

      router.push("/dashboard");
    } catch {
      setError(
        "Unable to connect to server"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-violet-800 via-purple-700 to-fuchsia-600 items-center justify-center p-12">
        <div className="max-w-md text-white">
          <h1 className="text-6xl font-bold">
            FlexManager
          </h1>

          <p className="mt-6 text-xl text-purple-100">
            Modern Gym Management System
          </p>

          <div className="mt-12 space-y-4">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              ✅ Member Management
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              ✅ Attendance Tracking
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              ✅ Reservations
            </div>

            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              ✅ Store & Inventory
            </div>
          </div>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex w-full lg:w-1/2 items-center justify-center bg-gradient-to-br from-slate-100 via-blue-50 to-amber-50 p-8">
        <div className="w-full max-w-md rounded-3xl bg-white p-10 shadow-xl">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gray-900">
              Welcome Back
            </h2>

            <p className="mt-3 text-gray-500">
              Sign in to your account
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-6"
          >
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                placeholder="Enter your email"
                className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-100 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-violet-700 to-fuchsia-600 py-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {loading
                ? "Signing In..."
                : "Sign In"}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-500">
            FlexManager © 2026
          </p>
        </div>
      </div>
    </div>
  );
}