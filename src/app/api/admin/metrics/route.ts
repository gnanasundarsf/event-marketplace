import { createClientServerActions } from '@/lib/supabase/server-actions';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClientServerActions();
    
    // Check authentication
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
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

    const isAdmin = userData?.role === 'admin' || adminUser;

    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get total counts
    const [usersResult, servicesResult] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('services').select('*', { count: 'exact', head: true })
    ]);

    // Get recent users (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: recentUsers } = await supabase
      .from('users')
      .select('*')
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: false })
      .limit(10);

    // Get recent services (last 7 days)
    const { data: recentServices } = await supabase
      .from('services')
      .select(`
        *,
        categories (
          name
        ),
        users (
          email
        )
      `)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: false })
      .limit(10);

    return NextResponse.json({
      totalUsers: usersResult.count || 0,
      totalServices: servicesResult.count || 0,
      recentUsers: recentUsers || [],
      recentServices: recentServices || []
    });
  } catch (error) {
    console.error('Error in GET /api/admin/metrics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
