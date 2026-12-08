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
  },
  {
    name: "Members",
    href: "/members",
    icon: Users,
  },
  {
    name: "Attendance",
    href: "/attendance",
    icon: CalendarCheck,
  },
  {
    name: "Memberships",
    href: "/memberships",
    icon: CreditCard,
  },
  {
    name: "Reservations",
    href: "/reservations",
    icon: Calendar,
  },
  {
    name: "Store",
    href: "/store",
    icon: ShoppingCart,
  },
  {
    name: "Inventory",
    href: "/inventory",
    icon: Package,
  },
  {
    name: "Reports",
    href: "/reports",
    icon: BarChart3,
  },
  {
    name: "Profile",
    href: "/profile",
    icon: User,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 min-h-screen bg-gradient-to-b from-violet-800 via-purple-700 to-fuchsia-600 text-white shadow-2xl">
      <div className="p-8">
        <h1 className="text-4xl font-bold">
          FlexManager
        </h1>

        <p className="mt-2 text-purple-100">
          Gym Management System
        </p>
      </div>

      <nav className="px-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          const active = pathname === item.href;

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

              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}