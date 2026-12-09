/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This API generates reports for FlexManager.
 * It retrieves attendance, membership, and pricing records.
 * Database requests are performed asynchronously.
 * It calculates attendance, membership, and payment statistics.
 * Only administrators can access the report information.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const supabase = await createClient();

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [
    totalAttendance,
    checkedIn,
    completedVisits,
    totalMemberships,
    activeMemberships,
    expiredMemberships,
    upcomingMemberships,
    memberships,
    plans,
  ] = await Promise.all([
    supabase
      .from("attendance")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("attendance")
      .select("*", { count: "exact", head: true })
      .is("check_out", null),

    supabase
      .from("attendance")
      .select("*", { count: "exact", head: true })
      .not("check_out", "is", null),

    supabase
      .from("memberships")
      .select("*", { count: "exact", head: true }),

    supabase
      .from("memberships")
      .select("*", { count: "exact", head: true })
      .lte("start_date", today)
      .gte("expiry_date", today),

    supabase
      .from("memberships")
      .select("*", { count: "exact", head: true })
      .lt("expiry_date", today),

    supabase
      .from("memberships")
      .select("*", { count: "exact", head: true })
      .gt("start_date", today),

    supabase
      .from("memberships")
      .select("plan_id, payment_status"),

    supabase
      .from("membership_plans")
      .select("id, price"),
  ]);

  const results = [
    totalAttendance,
    checkedIn,
    completedVisits,
    totalMemberships,
    activeMemberships,
    expiredMemberships,
    upcomingMemberships,
    memberships,
    plans,
  ];

  const failed = results.find((result) => result.error);

  if (failed?.error) {
    return NextResponse.json(
      { error: "Unable to generate reports." },
      { status: 500 }
    );
  }

  const planPrices = new Map(
    (plans.data ?? []).map((plan) => [
      plan.id,
      Number(plan.price),
    ])
  );

  let paidRevenue = 0;
  let pendingRevenue = 0;
  let paidMemberships = 0;
  let pendingMemberships = 0;

  for (const membership of memberships.data ?? []) {
    const price = planPrices.get(membership.plan_id) ?? 0;

    if (membership.payment_status === "paid") {
      paidRevenue += price;
      paidMemberships++;
    }

    if (membership.payment_status === "pending") {
      pendingRevenue += price;
      pendingMemberships++;
    }
  }

  return NextResponse.json({
    attendance: {
      total: totalAttendance.count ?? 0,
      checkedIn: checkedIn.count ?? 0,
      completed: completedVisits.count ?? 0,
    },

    revenue: {
      paid: paidRevenue,
      pending: pendingRevenue,
      total: paidRevenue + pendingRevenue,
      paidMemberships,
      pendingMemberships,
    },

    memberships: {
      total: totalMemberships.count ?? 0,
      active: activeMemberships.count ?? 0,
      expired: expiredMemberships.count ?? 0,
      upcoming: upcomingMemberships.count ?? 0,
    },
  });
}