import { NextResponse } from 'next/server';
import { createClient as createClientAnon } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) {
      return NextResponse.json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not set' }, { status: 500 });
    }

    const body = await request.json().catch(() => ({}));
    if (body.secret !== process.env.ADMIN_POLICY_FIX_SECRET) {
      return NextResponse.json({ error: 'Missing or invalid secret' }, { status: 401 });
    }

    // 1) Try calling the RPC apply_policy_fix() which should be created by running
    // scripts/create-apply-policy-rpc.sql in the SQL editor. This RPC is SECURITY DEFINER
    // and will apply the conservative policy changes.
    const admin = createClientAnon(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
      auth: { persistSession: false },
    });

    try {
      const rpcResult = await admin.rpc('apply_policy_fix');
      return NextResponse.json({ ok: true, rpcResult });
    } catch (rpcErr: any) {
      // If RPC is not available or fails, fall back to returning the SQL file so the
      // operator can run it manually in the SQL editor.
      console.warn('RPC call failed:', rpcErr?.message || rpcErr);
      const sqlPath = path.join(process.cwd(), 'scripts', 'fix-users-policies.sql');
      let sql = '';
      if (fs.existsSync(sqlPath)) {
        sql = fs.readFileSync(sqlPath, { encoding: 'utf8' });
      }
      return NextResponse.json({ ok: false, note: 'RPC failed. Run the SQL manually.', error: String(rpcErr?.message || rpcErr), sql });
    }
  } catch (err: any) {
    console.error('Error applying policy fix:', err);
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
