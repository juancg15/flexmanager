/*
 * Authors: Gaurab Sapkota and Juan Garcia
 * Date: December 8, 2026
 * Description:
 * This page serves as the entry point for FlexManager.
 * It handles requests to the root URL of the application.
 * It automatically redirects visitors to the login page.
 * This allows users to access the authentication system.
 * The output is a redirect to the login screen.
 */

import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");
}