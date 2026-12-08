
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the gym attendance tracking REST API.
 * It receives requests containing member and attendance information.
 * It validates authentication, permissions, and attendance records.
 * Supabase processes member check-ins, check-outs, and record deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// GET: Retrieve attendance records.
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
    .from("attendance")
    .select("*")
    .order("check_in", { ascending: false });

  // Regular users can only view their own attendance.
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
      { error: "Unable to retrieve attendance" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Check a gym member in.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const memberId = Number(body?.member_id);

  if (!Number.isSafeInteger(memberId) || memberId <= 0) {
    return NextResponse.json(
      { error: "Valid member ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Check whether the member is already checked in.
  const { data: existing, error: checkError } =
    await supabase
      .from("attendance")
      .select("id")
      .eq("member_id", memberId)
      .is("check_out", null)
      .limit(1)
      .maybeSingle();

  if (checkError) {
    return NextResponse.json(
      { error: "Unable to check attendance" },
      { status: 500 }
    );
  }

  if (existing) {
    return NextResponse.json(
      { error: "Member is already checked in" },
      { status: 409 }
    );
  }

  // Create the attendance record.
  const { data, error } = await supabase
    .from("attendance")
    .insert({
      member_id: memberId,
      check_in: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to check in member" },
      {
        status:
          error.code === "23503" ? 400 :
          error.code === "23505" ? 409 : 500
      }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Check a gym member out.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Valid attendance ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("attendance")
    .update({
      check_out: new Date().toISOString(),
    })
    .eq("id", id)
    .is("check_out", null)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to check out member" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Attendance not found or already checked out" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove an attendance record.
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
      { error: "Valid attendance ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("attendance")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete attendance record" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Attendance record not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Attendance record deleted successfully",
  });
}
