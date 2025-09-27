"use client";
import * as React from "react";
import { createClientBrowser } from "@/lib/supabase/browser";

export default function EmailLoginForm() {
  const supabase = createClientBrowser();
  const [email, setEmail] = React.useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo }
    });
    if (error) alert(error.message);
    else alert("Check your email for the magic link.");
  };

  return (
    <form onSubmit={onSubmit} style={{ display: "grid", gap: 8 }}>
      <input
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        style={{ padding: 8 }}
      />
      <button type="submit">Send Magic Link</button>
    </form>
  );
}
