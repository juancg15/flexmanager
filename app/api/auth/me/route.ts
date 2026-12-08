/*
 * Author: Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This API retrieves the current authenticated user.
 * It checks the user's Supabase session.
 * It retrieves the user's profile and access level.
 * Unauthenticated requests receive an unauthorized response.
 * The output is the current user's profile information.
 */

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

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