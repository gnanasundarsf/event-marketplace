import { createClientServer } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function requireUser(nextPath?: string) {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const to = nextPath ? `/auth/login?next=${encodeURIComponent(nextPath)}` : "/auth/login";
    redirect(to);
  }
  return session.user;
}

export async function requireRole(roles: string[] = ["provider"], nextPath?: string) {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    const to = nextPath ? `/auth/login?next=${encodeURIComponent(nextPath)}` : "/auth/login";
    redirect(to);
  }

  const { data: meRow } = await supabase
    .from("users")
    .select("role")
    .eq("auth_user_id", session.user.id)
    .single();

  if (!meRow || !roles.includes(meRow.role)) {
    const to = nextPath ? `/auth/login?next=${encodeURIComponent(nextPath)}` : "/auth/login";
    redirect(to);
  }

  return meRow;
}
