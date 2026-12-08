/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file creates the Supabase browser client.
 * It reads the project URL and publishable key.
 * It allows client components to communicate with Supabase.
 * It returns a configured client for authentication and data operations.
 */

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}