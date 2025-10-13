import { NextResponse } from "next/server";
import { createClientServerActions } from "@/lib/supabase/server-actions";

export async function GET(request: Request) {
  const supabase = await createClientServerActions();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    // ensure a row exists in public.users
    const { error } = await supabase.from("users").upsert({
      auth_user_id: user.id,
      email: user.email,
      full_name: user.user_metadata?.name ?? null,
      role: "end_user"
    }, { onConflict: "auth_user_id" });

    if (error) {
      // Log server-side if needed; do not expose details
      // console.error(error);
    }
  }
  return NextResponse.json({ ok: true });
}
