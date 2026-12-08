/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This file implements the facility reservation REST API.
 * It receives requests containing member and facility information.
 * It validates authentication, permissions, and reservation details.
 * Supabase processes reservation retrieval, creation, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

const facilities = [
  "Yoga Studio",
  "Basketball Court",
  "Spin Studio",
  "Personal Training Room",
];

// GET: Retrieve facility reservations.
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
    .from("reservations")
    .select("*")
    .order("reservation_time", { ascending: true });

  // Regular users can only view their own reservations.
  if (user.role !== "admin") {
    const { data: member, error: memberError } =
      await supabase
        .from("members")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

    if (memberError) {
      return NextResponse.json(
        { error: "Unable to retrieve member" },
        { status: 500 }
      );
    }

    if (!member) {
      return NextResponse.json([]);
    }

    query = query.eq("member_id", member.id);
  }

  const { data, error } = await query;

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve reservations" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Create a facility reservation.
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
  const facility = body?.facility;
  const reservationTime = body?.reservation_time;

  // Validate reservation information.
  if (
    !Number.isSafeInteger(memberId) ||
    memberId <= 0 ||
    typeof facility !== "string" ||
    !facilities.includes(facility) ||
    typeof reservationTime !== "string" ||
    Number.isNaN(Date.parse(reservationTime))
  ) {
    return NextResponse.json(
      { error: "Valid reservation information is required" },
      { status: 400 }
    );
  }

  const scheduledTime = new Date(reservationTime);

  if (scheduledTime.getTime() <= Date.now()) {
    return NextResponse.json(
      { error: "Reservation must be scheduled in the future" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Retrieve the selected member.
  const { data: member, error: memberError } =
    await supabase
      .from("members")
      .select("id, first_name, last_name")
      .eq("id", memberId)
      .maybeSingle();

  if (memberError) {
    return NextResponse.json(
      { error: "Unable to retrieve member" },
      { status: 500 }
    );
  }

  if (!member) {
    return NextResponse.json(
      { error: "Member not found" },
      { status: 404 }
    );
  }

  // Check for an existing facility reservation.
  const { data: existing, error: checkError } =
    await supabase
      .from("reservations")
      .select("id")
      .eq("facility", facility)
      .eq("reservation_time", scheduledTime.toISOString())
      .eq("status", "Reserved")
      .limit(1)
      .maybeSingle();

  if (checkError) {
    return NextResponse.json(
      { error: "Unable to check facility availability" },
      { status: 500 }
    );
  }

  if (existing) {
    return NextResponse.json(
      { error: "Facility is already reserved at this time" },
      { status: 409 }
    );
  }

  // Create the reservation.
  const { data, error } = await supabase
    .from("reservations")
    .insert({
      member_id: memberId,
      member_name: `${member.first_name} ${member.last_name}`,
      facility,
      reservation_time: scheduledTime.toISOString(),
      status: "Reserved",
    })
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: "Facility is already reserved at this time" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create reservation" },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// DELETE: Cancel a facility reservation.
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
      { error: "Valid reservation ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reservations")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete reservation" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Reservation not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Reservation deleted successfully",
  });
}