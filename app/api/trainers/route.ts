
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the trainer management REST API.
 * It receives HTTP requests containing trainer information.
 * It validates authentication, permissions, and input data.
 * Supabase processes trainer retrieval, creation, updates, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Validate trainer information.
function validateTrainer(body: Record<string, unknown>) {
  const { first_name, last_name, email, specialization, phone } = body;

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
    specialization:
      typeof specialization === "string" ? specialization.trim() : null,
    phone: typeof phone === "string" ? phone.trim() : null,
  };
}

// GET: Retrieve all trainers.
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
    .from("trainers")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve trainers" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Add a new trainer.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);

  const trainer = body ? validateTrainer(body) : null;

  if (!trainer) {
    return NextResponse.json(
      { error: "Valid first name, last name and email are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trainers")
    .insert(trainer)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to add trainer" },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Update an existing trainer.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);

  const trainer = body ? validateTrainer(body) : null;
  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0 || !trainer) {
    return NextResponse.json(
      { error: "Valid trainer ID and information are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trainers")
    .update(trainer)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update trainer" },
      { status: error.code === "23505" ? 409 : 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Trainer not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove a trainer.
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
      { error: "Valid trainer ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("trainers")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete trainer" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Trainer not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Trainer deleted successfully",
  });
}
