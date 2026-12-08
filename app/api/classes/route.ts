
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the fitness class management REST API.
 * It receives HTTP requests containing class information.
 * It validates user permissions and class scheduling details.
 * Supabase processes class retrieval, creation, updates, and deletion.
 * The API returns JSON responses containing results or error messages.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Validate fitness class information.
function validateClass(body: Record<string, unknown>) {
  const { name, description, trainer_id, scheduled_at, capacity } = body;

  const classCapacity = Number(capacity);

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof scheduled_at !== "string" ||
    Number.isNaN(Date.parse(scheduled_at)) ||
    !Number.isSafeInteger(classCapacity) ||
    classCapacity <= 0
  ) {
    return null;
  }

  const trainerId =
    trainer_id === null ||
    trainer_id === undefined ||
    trainer_id === ""
      ? null
      : Number(trainer_id);

  if (
    trainerId !== null &&
    (!Number.isSafeInteger(trainerId) || trainerId <= 0)
  ) {
    return null;
  }

  return {
    name: name.trim(),
    description:
      typeof description === "string" ? description.trim() : null,
    trainer_id: trainerId,
    scheduled_at: new Date(scheduled_at).toISOString(),
    capacity: classCapacity,
  };
}

// GET: Retrieve all fitness classes.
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
    .from("fitness_classes")
    .select("*, trainers(id, first_name, last_name)")
    .order("scheduled_at", { ascending: true });

  if (error) {
    return NextResponse.json(
      { error: "Unable to retrieve fitness classes" },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// POST: Create a fitness class.
export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const fitnessClass = body ? validateClass(body) : null;

  if (!fitnessClass) {
    return NextResponse.json(
      { error: "Valid class information is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("fitness_classes")
    .insert(fitnessClass)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: "Unable to create fitness class" },
      { status: error.code === "23503" ? 400 : 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

// PUT: Update a fitness class.
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const fitnessClass = body ? validateClass(body) : null;
  const id = Number(body?.id);

  if (!Number.isSafeInteger(id) || id <= 0 || !fitnessClass) {
    return NextResponse.json(
      { error: "Valid class ID and information are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("fitness_classes")
    .update(fitnessClass)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to update fitness class" },
      { status: error.code === "23503" ? 400 : 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Fitness class not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(data);
}

// DELETE: Remove a fitness class.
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
      { error: "Valid class ID is required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("fitness_classes")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Unable to delete fitness class" },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Fitness class not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    message: "Fitness class deleted successfully",
  });
}
