import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase/server";
import ServicesClient from "./ServicesClient";

export default async function ProviderServicesPage() {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect("/auth/login?next=/provider/services");

  // get provider id
  const { data: userRow } = await supabase
    .from('users')
    .select('id')
    .eq('auth_user_id', session.user.id)
    .single();

  const providerId = userRow?.id;

  // fetch services for provider
  const { data: services } = await supabase
    .from('services')
    .select('id,title,category_id,base_price,price_unit,is_active,description')
    .eq('provider_id', providerId)
    .order('id', { ascending: false });

  // fetch categories
  const { data: categories } = await supabase.from('categories').select('id,name');

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold">Your Services</h1>
      <p className="text-sm text-gray-600 mt-2">Manage the services you offer.</p>

      <section className="mt-6">
        {/* Client handles create/edit/delete */}
        {/* Server -> Client forwarding: ServicesClient is a client component receiving server props */}
        <ServicesClient initialServices={services ?? []} categories={categories ?? []} />
      </section>
    </main>
  );
}
