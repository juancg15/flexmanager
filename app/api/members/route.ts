
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the member management REST API.
 * It receives HTTP requests containing gym member information.
 * It validates user authentication, permissions, and input data.
 * Supabase processes member retrieval, creation, updates, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Validate member information.
function validateMember(body: Record<string, unknown>) {
  const { first_name, last_name, email, phone } = body;

  if (
    typeof first_name !== "string" ||
    typeof last_name !== "string" ||
    typeof email !== "string" ||
    !first_name.trim() ||
    !last_name.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return null;
  }

  return {
    first_name: first_name.trim(),
    last_name: last_name.trim(),
    email: email.trim().toLowerCase(),
    phone: typeof phone === "string" ? phone.trim() : null,
  };
}

// GET: Retrieve gym members.
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const supabase = await createClient();

  // Regular users can only view their own member profile.
  if (user.role !== "admin") {
    const { data: { user: authUser } } =
      await supabase.auth.getUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data, error } = await supabase
      .from("members")
      .select("*")
      .eq("user_id", authUser.id);

    if (error) {
      return NextResponse.json(
        { error: "Unable to retrieve member profile" },
        { status: 500 }
      );
    }

    return NextResponse.json(data);
  }

  // Administrators can view all members.
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve members" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Add a new gym member.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const member = body ? validateMember(body) : null;

  if (!member) {
    return NextResponse.json(
      { error: "Valid first name, last name and email are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("members")
    .insert(member)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to add member" },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Update an existing gym member.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const member = body ? validateMember(body) : null;
  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0 || !member) {
    return NextResponse.json(
      { error: "Valid member ID and information are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("members")
    .update(member)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update member" },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Member not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove a gym member.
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
      { error: "Valid member ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("members")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete member" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Member not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Member deleted successfully",
  });
}
