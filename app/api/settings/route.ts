/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This API manages gym configuration settings.
 * It retrieves the gym name, email, and phone number.
 * It validates and processes configuration updates.
 * Only administrators can access and modify settings.
 * The output is the current saved gym configuration.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";

// Retrieve gym settings
export async function GET() {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("gym_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data);
}

// Update gym settings
export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (user?.role !== "admin") {
    return NextResponse.json(
      { error: "Access denied." },
      { status: user ? 403 : 401 }
    );
  }

  const body = await request.json();

  const gym_name =
    typeof body.gym_name === "string"
      ? body.gym_name.trim()
      : "";

  const email =
    typeof body.email === "string"
      ? body.email.trim()
      : "";

  const phone =
    typeof body.phone === "string"
      ? body.phone.trim()
      : "";

  if (
    !gym_name ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { error: "Please enter a valid gym name and email." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("gym_settings")
    .update({
      gym_name,
      email,
      phone,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select()
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 400 }
    );
  }

  return NextResponse.json({
    message: "Settings updated successfully.",
    settings: data,
  });
}