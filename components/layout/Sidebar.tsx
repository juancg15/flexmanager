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
} from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="w-72 min-h-screen bg-gradient-to-b from-violet-800 via-purple-700 to-fuchsia-600 text-white">
      <div className="p-8">
        <h1 className="text-4xl font-bold">
          FlexManager
        </h1>

        <p className="mt-2 text-purple-100">
          Gym Management System
        </p>
      </div>

      <nav className="px-4 space-y-2">
        <a
          href="/dashboard"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <LayoutDashboard size={20} />
          Dashboard
        </a>

        <a
          href="/members"
          className="flex items-center gap-3 rounded-2xl bg-white/20 p-4 font-semibold"
        >
          <Users size={20} />
          Members
        </a>

        <a
          href="/attendance"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <CalendarCheck size={20} />
          Attendance
        </a>

        <a
          href="/memberships"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <CreditCard size={20} />
          Memberships
        </a>

        <a
          href="/reservations"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <Calendar size={20} />
          Reservations
        </a>

        <a
          href="/store"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <ShoppingCart size={20} />
          Store
        </a>

        <a
          href="/inventory"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <Package size={20} />
          Inventory
        </a>

        <a
          href="/reports"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <BarChart3 size={20} />
          Reports
        </a>

        <a
          href="/settings"
          className="flex items-center gap-3 rounded-2xl p-4 transition hover:bg-white/20"
        >
          <Settings size={20} />
          Settings
        </a>
      </nav>
    </aside>
  );
}