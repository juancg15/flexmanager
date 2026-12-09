/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This component provides the shared dashboard layout.
 * It retrieves the authenticated user's profile and role.
 * It redirects unauthenticated users to the login page.
 * It passes the user's name and role to the navigation components.
 * The output is a role-based layout with navigation and page content.
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load profile");
        }

        const data = await response.json();

        setFullName(
          data.user.fullName ?? data.user.email ?? "User"
        );

        setRole(data.user.role ?? "user");
        setLoading(false);
      } catch {
        setError("Unable to load user profile");
        setLoading(false);
      }
    }

    loadUser();
  }, [router]);

  if (loading) {
    return (
      <div className="p-8 text-gray-900">
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-yellow-50">
      <Sidebar role={role} />

      <div className="flex-1 flex flex-col">
        <Navbar fullName={fullName} />

        <main className="p-8">
          {children}
        </main>
      </div>
    </div>
  );
}