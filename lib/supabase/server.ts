/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file creates the Supabase server client.
 * It reads environment variables and session cookies.
 * It manages authentication sessions on the server.
 * It returns a configured client for secure server-side operations.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Components cannot always modify cookies.
          }
        },
      },
    }
  );
}