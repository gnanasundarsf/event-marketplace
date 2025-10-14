import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase/server";
import ProfileForm from "./ProfileForm";

export default async function ProviderProfilePage() {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login?next=/provider/profile");

  // get provider id from users table
  const { data: userRow } = await supabase
    .from("users")
    .select("id")
    .eq("auth_user_id", session.user.id)
    .single();

  const providerId = userRow?.id;

  // fetch provider profile
  const { data: profile } = await supabase
    .from("provider_profiles")
    .select("*")
    .eq("id", providerId)
    .single();

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-semibold">Provider Profile</h1>
      <p className="text-sm text-gray-600 mt-2">Manage your public profile information.</p>

      <section className="mt-6">
        {/* Client form handles submission to /api/provider/profile */}
        {/* Server -> Client forwarding: ProfileForm is a client component receiving server props */}
        <ProfileForm initialData={profile ?? null} />
      </section>
    </main>
  );
}
