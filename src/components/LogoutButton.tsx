"use client";
import { createClientBrowser } from "@/lib/supabaseClient";

export function LogoutButton() {
  const supabase = createClientBrowser();
  const onLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/"; // refresh UI
  };
  return <button onClick={onLogout}>Logout</button>;
}
