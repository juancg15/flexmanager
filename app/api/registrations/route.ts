
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the fitness class registration REST API.
 * It receives requests to view, create, and cancel registrations.
 * It validates user authentication and identifies the gym member.
 * Supabase processes the registration database operations.
 * The API returns JSON responses containing results or errors.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET: Retrieve the current member's registrations.
export async function GET() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { data: member, error: memberError } = await supabase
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
    return NextResponse.json(
      { error: "Member profile not found" },
      { status: 404 }
    );
  }

  const { data, error } = await supabase
    .from("class_registrations")
    .select("*")
    .eq("member_id", member.id);

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve registrations" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Register for a fitness class.
export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const classId = Number(body?.class_id);

  if (!Number.isSafeInteger(classId) || classId <= 0) {
    return NextResponse.json(
      { error: "Valid class ID is required" },
      { status: 400 }
    );
  }

  const { data: member, error: memberError } = await supabase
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
    return NextResponse.json(
      { error: "Member profile not found" },
      { status: 404 }
    );
  }

  // Check for an existing registration.
  const { data: existing, error: checkError } = await supabase
    .from("class_registrations")
    .select("id")
    .eq("class_id", classId)
    .eq("member_id", member.id)
    .maybeSingle();

  if (checkError) {
    return NextResponse.json(
      { error: "Unable to check registrations" },
      { status: 500 }
    );
  }

  if (existing) {
    return NextResponse.json(
      { error: "Already registered for this class" },
      { status: 409 }
    );
  }

  // Create the registration.
  const { data, error } = await supabase
    .from("class_registrations")
    .insert({
      class_id: classId,
      member_id: member.id,
      registered_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to register for class" },
      {
        status:
          error.code === "23505" ? 409 :
          error.code === "23503" ? 400 : 500
      }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// DELETE: Cancel a class registration.
export async function DELETE(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));

  if (!Number.isSafeInteger(id) || id <= 0) {
    return NextResponse.json(
      { error: "Valid registration ID is required" },
      { status: 400 }
    );
  }

  const { data: member, error: memberError } = await supabase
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
    return NextResponse.json(
      { error: "Member profile not found" },
      { status: 404 }
    );
  }

  const { data, error } = await supabase
    .from("class_registrations")
    .delete()
    .eq("id", id)
    .eq("member_id", member.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to cancel registration" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Registration not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Registration cancelled successfully",
  });
}
