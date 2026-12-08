
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the FlexManager registration API.
 * It receives the user's full name, email, and password.
 * It validates the registration information before processing.
 * Supabase Auth creates the authentication account.
 * The API returns a registration confirmation or error message.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST: Register a new user.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const fullName = body?.full_name;
  const email = body?.email;
  const password = body?.password;

  // Validate registration information.
  if (
    typeof fullName !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !fullName.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    password.length < 8
  ) {
    return NextResponse.json(
      {
        error:
          "Valid name, email and password of at least 8 characters are required",
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Create the authentication account.
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to register account" },
      { status: 400 }
    );
  }

  return NextResponse.json(
    {
      message: data.session
        ? "Registration successful"
        : "Check your email to confirm your registration",
      requiresEmailConfirmation: !data.session,
    },
    { status: 200 }
  );
}
