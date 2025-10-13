"use client";
import * as React from "react";
import { createClientBrowser } from "@/lib/supabaseClient";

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
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[color:var(--brand)]"
      />
      <button type="submit" className="btn w-full">Send Magic Link</button>
    </form>
  );
}
