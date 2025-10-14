import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase/server";

export default async function ProviderHome() {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login?next=/provider");

  // fetch user row
  const { data: meRow } = await supabase
    .from("users")
    .select("auth_user_id, email, full_name, role")
    .eq("auth_user_id", session.user.id)
    .single();

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold">Provider Dashboard</h1>
      <p className="text-sm text-gray-600 mt-2">Welcome{meRow?.full_name ? `, ${meRow.full_name}` : ""} — manage your provider profile and offerings.</p>

      <section className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <a href="/provider/profile" className="block p-4 border rounded-lg hover:shadow">
          <h2 className="font-medium">Profile</h2>
          <p className="text-sm text-gray-600">Edit your public profile and contact details.</p>
        </a>

        <a href="/provider/services" className="block p-4 border rounded-lg hover:shadow">
          <h2 className="font-medium">Services</h2>
          <p className="text-sm text-gray-600">Add, edit, and manage services you offer.</p>
        </a>

        <a href="/provider/portfolio" className="block p-4 border rounded-lg hover:shadow">
          <h2 className="font-medium">Portfolio</h2>
          <p className="text-sm text-gray-600">Showcase past work and success stories.</p>
        </a>
      </section>
    </main>
  );
}
