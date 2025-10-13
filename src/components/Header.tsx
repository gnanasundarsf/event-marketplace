import Link from "next/link";
import { createClientServer } from "@/lib/supabase/server";
import { LogoutButton } from "./LogoutButton";

export default async function Header() {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user;

  return (
    <header style={{ padding: 12, borderBottom: "1px solid #eee", display: "flex", gap: 16, alignItems: "center" }}>
      <Link href="/">Home</Link>
      <Link href="/services">Services</Link>
      <Link href="/add-service">Add Service</Link>
      <Link href="/test-supabase">Test</Link>
      <div style={{ marginLeft: "auto" }}>
        {user ? (
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ opacity: 0.7 }}>{`Hi, ${user.user_metadata?.name || user.email}`}</span>
            <LogoutButton />
          </div>
        ) : (
          <Link href="/auth/login">Login</Link>
        )}
      </div>
    </header>
  );
}
