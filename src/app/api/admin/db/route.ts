import { NextResponse } from 'next/server';
import { createClientServerActions } from '@/lib/supabase/server-actions';

// Returns non-sensitive Supabase DB details for admins or when a valid ADMIN_INSPECT_KEY is provided.
export async function GET(request: Request) {
  try {
    const supabase = await createClientServerActions();

    // Allow inspection via an ADMIN_INSPECT_KEY header for local/dev use (optional).
    const adminKey = request.headers.get('x-admin-key');
    const envAdminKey = process.env.ADMIN_INSPECT_KEY;

    // Check authentication via session
    const { data: { session } } = await supabase.auth.getSession();

    // If no session, allow only if admin key matches
    let isAdmin = false;
    if (session) {
      const { data: userData } = await supabase
        .from('users')
        .select('role')
        .eq('auth_user_id', session.user.id)
        .single();

      const { data: adminUser } = await supabase
        .from('admin_users')
        .select('auth_user_id')
        .eq('auth_user_id', session.user.id)
        .single();

      isAdmin = userData?.role === 'admin' || !!adminUser;
    }

    if (!isAdmin) {
      if (!envAdminKey || adminKey !== envAdminKey) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // Known tables to inspect (non-exhaustive)
    const tables = ['users', 'services', 'provider_profiles', 'admin_users', 'categories'];

    // Collect row counts and a sample row for each table
    const results: Record<string, any> = {};

    await Promise.all(
      tables.map(async (t) => {
        try {
          const countRes = await supabase.from(t).select('*', { count: 'exact', head: true });
          const { data: sample } = await supabase.from(t).select('*').limit(1).maybeSingle();
          results[t] = {
            count: countRes.count ?? null,
            sample: sample ?? null,
            sampleColumns: sample ? Object.keys(sample) : [],
          };
        } catch (e) {
          results[t] = { error: String(e) };
        }
      })
    );

    // Return masked URL and the results
    const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || null;
    const maskedUrl = rawUrl ? maskSupabaseUrl(rawUrl) : null;

    return NextResponse.json({ supabaseUrl: maskedUrl, tables: results });
  } catch (err: any) {
    console.error('Error in GET /api/admin/db:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

function maskSupabaseUrl(url: string) {
  // Keep protocol and host, remove any path/keys
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host}`;
  } catch (e) {
    return url.replace(/(:\/\/).*$/, '$1***');
  }
}
