
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file provides authentication helpers for FlexManager.
 * It retrieves the current authenticated user from Supabase.
 * It reads the user's profile to determine their access level.
 * The administrator helper checks for administrative permissions.
 * These functions return authentication and role information.
 */

import { createClient } from "@/lib/supabase/server";

// Retrieve the authenticated user and their profile.
export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
    fullName: profile.full_name,
    role: profile.role,
  };
}

// Check whether the current user is an administrator.
export async function isAdmin() {
  const user = await getCurrentUser();

  return user?.role === "admin";
}
