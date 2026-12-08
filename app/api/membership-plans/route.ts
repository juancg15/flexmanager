
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the membership plan management REST API.
 * It receives HTTP requests containing membership plan information.
 * It validates user authentication, permissions, prices, and durations.
 * Supabase processes plan retrieval, creation, updates, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Validate membership plan information.
function validatePlan(body: Record<string, unknown>) {
  const { name, price, duration_days, description } = body;

  const planPrice = Number(price);
  const duration = Number(duration_days);

  if (
    typeof name !== "string" ||
    !name.trim() ||
    price === null ||
    price === undefined ||
    (typeof price !== "number" &&
      typeof price !== "string") ||
    String(price).trim() === "" ||
    !Number.isFinite(planPrice) ||
    planPrice < 0 ||
    planPrice > 99999999.99 ||
    !Number.isSafeInteger(duration) ||
    duration <= 0 ||
    duration > 2147483647
  ) {
    return null;
  }

  return {
    name: name.trim(),
    price: planPrice,
    duration_days: duration,
    description:
      typeof description === "string"
        ? description.trim()
        : null,
  };
}

// GET: Retrieve all membership plans.
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_plans")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve membership plans" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Create a membership plan.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const plan = body ? validatePlan(body) : null;

  if (!plan) {
    return NextResponse.json(
      { error: "Valid membership plan information is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_plans")
    .insert(plan)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to create membership plan" },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Update an existing membership plan.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const plan = body ? validatePlan(body) : null;
  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0 || !plan) {
    return NextResponse.json(
      { error: "Valid plan ID and information are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_plans")
    .update(plan)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update membership plan" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Membership plan not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove a membership plan.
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
      { error: "Valid membership plan ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("membership_plans")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      return NextResponse.json(
        { error: "Cannot delete a plan assigned to members" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to delete membership plan" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Membership plan not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Membership plan deleted successfully",
  });
}
