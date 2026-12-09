/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This component provides navigation for FlexManager.
 * It receives the authenticated user's account role.
 * Administrative navigation items are hidden from regular members.
 * The current page is highlighted using the pathname.
 * The output is a role-based navigation sidebar.
 */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CreditCard,
  Calendar,
  ShoppingCart,
  Package,
  BarChart3,
  Settings,
  User,
} from "lucide-react";

const menuItems = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    adminOnly: false,
  },
  {
    name: "Members",
    href: "/members",
    icon: Users,
    adminOnly: false,
  },
  {
    name: "Attendance",
    href: "/attendance",
    icon: CalendarCheck,
    adminOnly: false,
  },
  {
    name: "Memberships",
    href: "/memberships",
    icon: CreditCard,
    adminOnly: false,
  },
  {
    name: "Reservations",
    href: "/reservations",
    icon: Calendar,
    adminOnly: false,
  },
  {
    name: "Store",
    href: "/store",
    icon: ShoppingCart,
    adminOnly: true,
  },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Package,
    adminOnly: true,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
    adminOnly: true,
  },
  {
    name: "Profile",
    href: "/profile",
    icon: User,
    adminOnly: false,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    adminOnly: true,
  },
];

export default function Sidebar({
  role,
}: {
  role: string;
}) {
  const pathname = usePathname();
  const isAdmin = role === "admin";

  const visibleItems = menuItems.filter(
    (item) => !item.adminOnly || isAdmin
  );

  return (
    <aside className="w-72 min-h-screen bg-gradient-to-b from-violet-800 via-purple-700 to-fuchsia-600 text-white shadow-2xl">
      <div className="p-8">
        <h1 className="text-4xl font-bold">
          FlexManager
        </h1>

        <p className="mt-2 text-purple-100">
          Gym Management System
        </p>

        <p className="mt-3 text-sm text-purple-200">
          {isAdmin ? "Administrator" : "Member"}
        </p>
      </div>

      <nav className="px-4 space-y-2">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          const displayName =
            !isAdmin && item.name === "Members"
              ? "My Information"
              : item.name;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 rounded-2xl p-4 transition-all duration-200 ${
                active
                  ? "bg-white/20 font-semibold shadow-lg"
                  : "hover:bg-white/10"
              }`}
            >
              <Icon size={20} />

              <span>{displayName}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}