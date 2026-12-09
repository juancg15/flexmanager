/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This API retrieves and updates the authenticated user's profile.
 * It accepts updated name and email information.
 * It validates the input and verifies the user's authentication.
 * Profile changes are saved to the database and authentication system.
 * The API returns updated information or an appropriate error message.
 */

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// Retrieve current user
export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  return NextResponse.json({ user });
}

// Update current user
export async function PUT(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const full_name =
      typeof body.full_name === "string"
        ? body.full_name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    // Validate input
    if (!full_name || !email) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Update profile name
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name })
      .eq("id", user.id)
      .select("id")
      .single();

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 400 }
      );
    }

    // Update authentication email if changed
    const emailChanged =
      email !== user.email?.toLowerCase();

    if (emailChanged) {
      const { error: emailError } =
        await supabase.auth.updateUser({ email });

      if (emailError) {
        return NextResponse.json(
          {
            error:
              "Name saved, but email update failed: " +
              emailError.message,
          },
          { status: 400 }
        );
      }
    }

    return NextResponse.json({
      message: emailChanged
        ? "Profile saved. Check your email for confirmation if required."
        : "Profile updated successfully.",
      user: await getCurrentUser(),
    });

  } catch {
    return NextResponse.json(
      { error: "Unable to update profile." },
      { status: 500 }
    );
  }
}