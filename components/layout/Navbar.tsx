/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This component displays the FlexManager navigation header.
 * It receives the authenticated user's name.
 * It displays the user's name and profile initial.
 * The logout button calls the authentication API.
 * The user is redirected to the login page after signing out.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

type NavbarProps = {
  fullName: string;
};

export default function Navbar({ fullName }: NavbarProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        setError("Unable to log out");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Unable to connect to server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      <div>
        <h2 className="font-semibold text-gray-800">
          Welcome Back 👋
        </h2>
      </div>

      <div className="flex items-center gap-4">
        {error && (
          <span className="text-sm text-red-600">
            {error}
          </span>
        )}

        <span className="font-medium text-gray-800">
          {fullName}
        </span>

        <div className="w-10 h-10 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold">
          {fullName.charAt(0).toUpperCase()}
        </div>

        <button
          onClick={handleLogout}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-white hover:bg-red-700 cursor-pointer transition disabled:opacity-50"
        >
          <LogOut size={18} />
          {loading ? "Signing out..." : "Logout"}
        </button>
      </div>
    </header>
  );
}