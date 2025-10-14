import { NextResponse } from 'next/server';
import { createClientServerActions } from '@/lib/supabase/server-actions';
import { createClient as createClientAnon } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    // Always require an authenticated session first (prevents anonymous use of service role)
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const body = await request.json();
    const email = body.email ?? session.user.email ?? null;
    const full_name = body.full_name ?? (session.user as any).user_metadata?.name ?? null;

    // If a SUPABASE_SERVICE_ROLE_KEY is provided in the environment, use it to perform a privileged
    // insert server-side (bypassing RLS). This is the safe and common approach for creating
    // application rows that require admin privileges while still verifying the requesting user.
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const admin = createClientAnon(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY);
      const { data, error } = await admin
        .from('users')
        .insert({ auth_user_id: session.user.id, email, full_name })
        .select('id')
        .single();
      if (error) {
        console.error('Admin insert failed:', error);
        return NextResponse.json({ error: error.message || String(error), code: error.code }, { status: 500 });
      }
      return NextResponse.json({ ok: true, data });
    }

    // Fallback: try using the regular server client (subject to RLS/policies). This will return
    // the original DB error (useful for debugging if service role isn't available).
    const { data, error } = await supabase.from('users').insert({ auth_user_id: session.user.id, email, full_name }).select('id').single();
    if (error) {
      console.error('Failed to insert app user row (RLS):', error);
      return NextResponse.json({ error: error.message || String(error), code: error.code }, { status: 500 });
    }
    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    console.error('Error in POST /api/users/create:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
