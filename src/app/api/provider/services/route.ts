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

    const body = await request.json();
    const { title, category_id, description, base_price, price_unit } = body;
    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });

    const { data, error } = await supabase.from('services').insert({ provider_id: providerId, title, category_id, description, base_price, price_unit }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  } catch (err:any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const { data: userRow } = await supabase.from('users').select('id').eq('auth_user_id', session.user.id).single();
    const providerId = userRow?.id;
    if (!providerId) return NextResponse.json({ error: 'No provider id' }, { status: 400 });

    const body = await request.json();
    const { id, ...fields } = body;
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    // Update only rows that belong to this provider
    const { data, error } = await supabase.from('services').update(fields).eq('id', id).eq('provider_id', providerId).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  } catch (err:any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    const { data: userRow } = await supabase.from('users').select('id').eq('auth_user_id', session.user.id).single();
    const providerId = userRow?.id;
    if (!providerId) return NextResponse.json({ error: 'No provider id' }, { status: 400 });

    const body = await request.json();
    const { id } = body;
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    const { error } = await supabase.from('services').delete().eq('id', id).eq('provider_id', providerId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch (err:any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

export async function GET() {
  // Optional: return list of services for the current provider to make client reload simpler
  try {
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ data: [] });
    const { data: userRow } = await supabase.from('users').select('id').eq('auth_user_id', session.user.id).single();
    const providerId = userRow?.id;
    if (!providerId) return NextResponse.json({ data: [] });
    const { data } = await supabase.from('services').select('id,title,category_id,base_price,price_unit,is_active,description').eq('provider_id', providerId);
    return NextResponse.json({ data });
  } catch {
    return NextResponse.json({ data: [] });
  }
}
