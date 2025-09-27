import { NextResponse } from "next/server";
import { createClientServer } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await createClientServer();
    // Exchange the code for a session (works for OAuth & Email OTP)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      // Redirect with an error message if needed
      return NextResponse.redirect(new URL("/auth/login?error=auth", request.url));
    }
  }
  // Optionally, redirect to a 'next' param or dashboard
  const next = url.searchParams.get("next") || "/";
  return NextResponse.redirect(new URL(next, request.url));
}
