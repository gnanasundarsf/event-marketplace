import { createClientServer } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { MyServicesClient } from './MyServicesClient';

export default async function MyServicesPage({
  searchParams,
}: {
  searchParams: { create?: string; category_id?: string };
}) {
  const supabase = createClientServer();
  
  // Check if user is authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    redirect('/auth/login');
  }

  // Get the current user's app user ID
  const { data: userData, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('auth_user_id', session.user.id)
    .single();

  if (userError || !userData) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">My Services</h1>
        <p className="text-red-600">User profile not found. Please contact support.</p>
      </div>
    );
  }

  // Fetch user's services with category information
  const { data: services, error: servicesError } = await supabase
    .from('services')
    .select(`
      *,
      categories (
        id,
        name
      )
    `)
    .eq('user_id', userData.id)
    .order('created_at', { ascending: false });

  // Fetch all categories for the form
  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  if (servicesError || categoriesError) {
    console.error('Error fetching data:', { servicesError, categoriesError });
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">My Services</h1>
        <p className="text-red-600">Error loading services. Please try again.</p>
      </div>
    );
  }

  const showCreateForm = searchParams.create === '1';
  const preSelectedCategoryId = searchParams.category_id;

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Services</h1>
            <p className="text-lg text-[color:var(--muted)] mt-2">
              Manage your service offerings
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/categories" className="btn-ghost">
              Browse Categories
            </Link>
            <Link href="/services/my?create=1" className="btn">
              New Service
            </Link>
          </div>
        </div>
      </div>

        <MyServicesClient
          services={services || []}
          categories={categories || []}
          showCreateForm={showCreateForm}
          preSelectedCategoryId={preSelectedCategoryId}
        />

        <div className="mt-8">
          <Link href="/" className="text-[color:var(--brand)] hover:underline">
            ← Back to Home
          </Link>
        </div>
    </div>
  );
}
