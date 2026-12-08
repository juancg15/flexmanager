
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file implements the FlexManager logout API.
 * It receives a request to terminate the user's session.
 * The Supabase server client accesses the current session.
 * Supabase Auth signs the user out and clears session cookies.
 * The API returns a success message or an error response.
 */

import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// POST: Sign out the current user.
export async function POST() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    return NextResponse.json(
      { error: "Unable to log out" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    message: "Logout successful",
  });
}
