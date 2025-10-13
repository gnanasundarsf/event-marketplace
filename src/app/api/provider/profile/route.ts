import { NextResponse } from "next/server";
import { createClientServerActions } from "@/lib/supabase/server-actions";

export async function POST(request: Request) {
  try {
    const supabase = await createClientServerActions();
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

    // get provider id
    const { data: userRow } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .single();

    const providerId = userRow?.id;
    if (!providerId) return NextResponse.json({ error: 'No provider id' }, { status: 400 });

    const body = await request.json();
    const {
      display_name,
      bio,
      city,
      service_cities,
      avg_price_min,
      avg_price_max,
    } = body;

    // convert service_cities string to array if needed
    let citiesArr: string[] | null = null;
    if (service_cities) {
      if (Array.isArray(service_cities)) citiesArr = service_cities;
      else if (typeof service_cities === 'string') {
        citiesArr = service_cities.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }

    const upsertBody: any = {
      id: providerId,
      display_name,
      bio,
      city,
      service_cities: citiesArr,
      avg_price_min: avg_price_min ?? null,
      avg_price_max: avg_price_max ?? null,
    };

    const { data, error } = await supabase.from('provider_profiles').upsert(upsertBody, { onConflict: 'id' }).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
