"use client";
import { createClientBrowser } from "@/lib/supabase/browser";

export default function GoogleButton() {
  const supabase = createClientBrowser();

  const onGoogle = async () => {
    const redirectTo = `${window.location.origin}/auth/callback`;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { access_type: "offline", prompt: "consent" }
      }
    });
  };

  return (
    <button onClick={onGoogle} className="btn-ghost w-full">Continue with Google</button>
  );
}
