import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClientServer() {
  // cookies() must be awaited in this Next version before accessing values
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: (name: string) => cookieStore.get(name)?.value,
        set: (name: string, value: string, options: any) => {
          // In Server Components, we can't set cookies
          // This will be handled by the auth callback route
          console.warn('Cookie setting is not allowed in Server Components');
        },
        remove: (name: string, options: any) => {
          // In Server Components, we can't remove cookies
          // This will be handled by the auth callback route
          console.warn('Cookie removal is not allowed in Server Components');
        },
      },
    }
  );
}
