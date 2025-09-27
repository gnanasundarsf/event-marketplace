import { createClientServer } from '@/lib/supabase/server';

export default async function TestSupabasePage() {
  const supabase = createClientServer();  // createClientServer is sync now
  const { data: { session } } = await supabase.auth.getSession();

  return (
    <pre style={{ padding: 16 }}>
      {JSON.stringify({ hasSession: !!session }, null, 2)}
    </pre>
  );
}
