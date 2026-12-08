
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the FlexManager login API.
 * It receives an email address and password from the user.
 * It validates the required login information.
 * Supabase Auth authenticates the user and establishes a session.
 * The API returns a success message and the user's access level.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST: Authenticate a user.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  const email = body?.email;
  const password = body?.password;

  // Validate login information.
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Authenticate using Supabase Auth.
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

  if (error || !data.user) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  // Retrieve the user's access level.
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", data.user.id)
      .single();

  if (profileError || !profile) {
  console.error("Profile retrieval error:", profileError);
  console.error("Profile found:", Boolean(profile));

  await supabase.auth.signOut();

  return NextResponse.json(
    { error: "Unable to retrieve user profile" },
    { status: 500 }
  );
}

  return NextResponse.json({
    message: "Login successful",
    user: {
      id: data.user.id,
      email: data.user.email,
      full_name: profile.full_name,
      role: profile.role,
    },
  });
}
