
/*
 * Author: Juan Garcia
 * Date: December 7, 2026
 * Description:
 * This file manages authentication sessions for FlexManager.
 * It receives incoming requests and reads session cookies.
 * Supabase validates and refreshes authenticated sessions.
 * Unauthenticated users are redirected from protected pages.
 * The output is an updated response or login redirect.
 */

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const pathname = request.nextUrl.pathname;
const protectedRoutes: string[] = [
  "/dashboard",
  "/members",
  "/memberships",
  "/attendance",
  "/inventory",
  "/reservations",
  "/store",
  "/profile",
  "/reports",
  "/settings",
];

  const isProtected = protectedRoutes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );

  // Allow public pages during development before Supabase is configured.
  if (!url || !key) {
    if (isProtected) {
      return new NextResponse("Supabase is not configured.", {
        status: 503,
      });
    }

    return response;
  }

  // Create the Supabase authentication client.
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Validate the current user.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect pages from unauthenticated visitors.
  if (!user && isProtected) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";

    const redirect = NextResponse.redirect(loginUrl);

    response.cookies.getAll().forEach((cookie) =>
      redirect.cookies.set(cookie)
    );

    return redirect;
  }

  return response;
}

// Exclude static files and API routes.
// API routes will perform their own authorization checks.
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
