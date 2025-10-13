import { NextResponse } from "next/server";
import { createClientServerActions } from "@/lib/supabase/server-actions";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await createClientServerActions();
    // Exchange the code for a session (works for OAuth & Email OTP)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      // Redirect with an error message if needed
      return NextResponse.redirect(new URL("/auth/login?error=auth", request.url));
    }
  }
  
  // Check if user exists in our users table, if not redirect to categories for onboarding
  const supabase = await createClientServerActions();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (session) {
    const { data: userData } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .single();
    
    // If user doesn't exist in our users table, they need to complete onboarding
    // For now, redirect to categories as the new flow
    if (!userData) {
      return NextResponse.redirect(new URL("/categories", request.url));
    }
  }
  
  // Optionally, redirect to a 'next' param or default to categories
  const next = url.searchParams.get("next") || "/categories";
  return NextResponse.redirect(new URL(next, request.url));
}
