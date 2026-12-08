
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the membership management REST API.
 * It receives requests containing member and membership plan information.
 * It validates authentication, permissions, dates, and payment status.
 * Supabase processes membership retrieval, creation, updates, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Validate a calendar date.
function isValidDate(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

// Validate membership information.
function validateMembership(body: Record<string, unknown>) {
  const memberId = Number(body.member_id);
  const planId = Number(body.plan_id);
  const { start_date, expiry_date } = body;
  const paymentStatus = body.payment_status ?? "pending";

  if (
    !Number.isSafeInteger(memberId) ||
    memberId <= 0 ||
    !Number.isSafeInteger(planId) ||
    planId <= 0 ||
    !isValidDate(start_date) ||
    !isValidDate(expiry_date) ||
    expiry_date < start_date ||
    (paymentStatus !== "pending" &&
      paymentStatus !== "paid")
  ) {
    return null;
  }

  return {
    member_id: memberId,
    plan_id: planId,
    start_date,
    expiry_date,
    payment_status: paymentStatus,
  };
}

// GET: Retrieve memberships.
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const supabase = await createClient();

  let query = supabase
    .from("memberships")
    .select("*, membership_plans(name, price, duration_days)")
    .order("id", { ascending: true });

  // Regular users can only view their own memberships.
  if (user.role !== "admin") {
    const { data: { user: authUser } } =
      await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: member, error: memberError } =
      await supabase
        .from("members")
        .select("id")
        .eq("user_id", authUser.id)
        .maybeSingle();

    if (memberError) {
      return NextResponse.json(
        { error: "Unable to retrieve member" },
        { status: 500 }
      );
    }

    if (!member) {
      return NextResponse.json(
        { error: "Member profile not found" },
        { status: 404 }
      );
    }

    query = query.eq("member_id", member.id);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve memberships" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Assign a membership to a gym member.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const membership = body
    ? validateMembership(body)
    : null;

  if (!membership) {
    return NextResponse.json(
      { error: "Valid membership information is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memberships")
    .insert(membership)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to create membership" },
      { status: error.code === "23503" ? 400 : 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Update an existing membership.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const membership = body
    ? validateMembership(body)
    : null;

  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0 || !membership) {
    return NextResponse.json(
      { error: "Valid membership ID and information are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memberships")
    .update(membership)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update membership" },
      { status: error.code === "23503" ? 400 : 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Membership not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove a membership.
export async function DELETE(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Valid membership ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("memberships")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete membership" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Membership not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Membership deleted successfully",
  });
}
