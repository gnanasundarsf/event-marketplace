import { NextResponse } from "next/server";
import { createClientServerActions } from "@/lib/supabase/server-actions";

export async function POST(request: Request) {
  try {
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const { data: userRow } = await supabase.from('users').select('id').eq('auth_user_id', session.user.id).single();
    const providerId = userRow?.id;
    if (!providerId) return NextResponse.json({ error: 'No provider id' }, { status: 400 });

    const { url, caption, category_id } = await request.json();
    if (!url) return NextResponse.json({ error: 'url required' }, { status: 400 });

    const { data, error } = await supabase.from('portfolio_media').insert({ provider_id: providerId, url, caption, category_id }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  } catch (err:any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
