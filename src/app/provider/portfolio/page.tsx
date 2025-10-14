import { redirect } from "next/navigation";
import { createClientServer } from "@/lib/supabase/server";
import PortfolioClient from "./PortfolioClient";

export default async function ProviderPortfolioPage() {
  const supabase = await createClientServer();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/auth/login?next=/provider/portfolio');

  const { data: userRow } = await supabase.from('users').select('id').eq('auth_user_id', session.user.id).single();
  const providerId = userRow?.id;

  const { data: media } = await supabase.from('portfolio_media').select('*').eq('provider_id', providerId).order('created_at', { ascending: false });

  return (
    <main className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-semibold">Portfolio</h1>
      <p className="text-sm text-gray-600 mt-2">Upload and manage portfolio images.</p>

      <section className="mt-6">
        {/* Server -> Client transition: PortfolioClient is a client component receiving server props */}
        <PortfolioClient providerId={providerId} initialMedia={media ?? []} />
      </section>
    </main>
  );
}
