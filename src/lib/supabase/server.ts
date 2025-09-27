import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function createClientServer() {
  const cookieStorePromise = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get: async (name: string) => (await cookieStorePromise).get(name)?.value,
        set: async (name: string, value: string, options: any) =>
          (await cookieStorePromise).set({ name, value, ...options }),
        remove: async (name: string, options: any) =>
          (await cookieStorePromise).set({ name, value: "", ...options }),
      },
    }
  );
}
