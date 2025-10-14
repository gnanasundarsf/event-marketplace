import { createClientServer } from '@/lib/supabase/server';
import util from 'util';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { MyServicesClient } from './MyServicesClient';
// CreateAppProfile flow removed — use auth user id directly for services

export default async function MyServicesPage({
  searchParams,
}: {
  searchParams: { create?: string; category_id?: string };
}) {
  const supabase = await createClientServer();
  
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

  // If the app-specific `users` row is missing, we don't auto-create it here because
  // DB RLS/policies may block server-side inserts during a render. Instead, show a
  // client-callable button that triggers an API route to create the row.
  const appUserId = userData?.id ?? null;

  // We no longer require an app `users` row. Services.user_id stores the auth user id
  // in many deployments; if an app-specific users row exists we prefer that id, but
  // fall back to the auth user id stored in the session so the page continues to work.
  const ownerId = appUserId ?? session.user.id;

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
    .eq('user_id', ownerId)
    .order('created_at', { ascending: false });

  // If the DB returned an infinite-recursion policy error for `users`, attempt a
  // safer fallback: fetch services without nested relations (which can trigger
  // other table policies) and then join category names client-side using the
  // separate `categories` query below. This allows the page to render even when
  // certain RLS policies are misconfigured.
  let servicesFallback: any = null;
  let servicesFallbackError: any = null;
  if (servicesError && /infinite recursion detected in policy for relation "users"/i.test(String(servicesError.message || servicesError))) {
    try {
      const res = await supabase
        .from('services')
        .select(`id,title,description,base_price,price_unit,is_active,created_at,category_id,user_id`)
        .eq('user_id', ownerId)
        .order('created_at', { ascending: false });
      servicesFallback = res.data;
      servicesFallbackError = res.error;
      console.warn('Applied services fallback query (no nested relations) due to users policy recursion error');
    } catch (e) {
      servicesFallbackError = e;
    }
  }

  // Fetch all categories for the form
  const { data: categories, error: categoriesError } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  const formatSupabaseError = (err: any) => {
    if (!err) return null;
    // Supabase error objects often include message, details, hint, code, and status
    const { message, details, hint, code, status } = err as any;
    return { message, details, hint, code, status };
  };

  // Log structured, useful error details instead of an empty object. Use util.inspect
  // to show non-enumerable fields that Supabase sometimes stores on error objects.
  if (servicesError || categoriesError) {
    // Prefer to show the fallback error if present, but log both for debugging.
    console.error('Error fetching My Services data (servicesError):', util.inspect(servicesError, { showHidden: true, depth: 5 }));
    if (servicesFallbackError) {
      console.error('Services fallback error:', util.inspect(servicesFallbackError, { showHidden: true, depth: 5 }));
    }
    console.error('Error fetching My Services data (categoriesError):', util.inspect(categoriesError, { showHidden: true, depth: 5 }));
    console.error('Parsed summary:', {
      servicesError: formatSupabaseError(servicesError),
      servicesFallbackError: formatSupabaseError(servicesFallbackError),
      categoriesError: formatSupabaseError(categoriesError),
    });
  }

  // Only block rendering when data is actually missing (null/undefined) and there was an error.
  const servicesMissing = (services === null || services === undefined) && !!servicesError;
  const categoriesMissing = (categories === null || categories === undefined) && !!categoriesError;
  // If the primary services query failed but a fallback succeeded, use that data.
  const effectiveServices = services ?? servicesFallback ?? null;
  const effectiveServicesError = servicesError ?? servicesFallbackError ?? null;

  const effectiveServicesMissing = (effectiveServices === null || effectiveServices === undefined) && !!effectiveServicesError;
  if (effectiveServicesMissing || categoriesMissing) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">My Services</h1>
        <p className="text-red-600">Error loading services. Please try again.</p>
      </div>
    );
  }

  const showCreateForm = searchParams.create === '1';
  const preSelectedCategoryId = searchParams.category_id;

  // Continue rendering even if an app `users` row is missing — we use the auth user id
  // as the owner where appropriate so creators can add services without an app profile.

  // If we used the fallback which doesn't include nested `categories`, enrich the
  // returned rows by mapping `category_id` to the loaded `categories` array so the
  // client component receives a consistent shape.
  const finalServices = (services ?? servicesFallback ?? []).map((s: any) => {
    if (!s.categories) {
      const cat = (categories || []).find((c: any) => String(c.id) === String(s.category_id));
      return { ...s, categories: cat ? { id: cat.id, name: cat.name } : { id: s.category_id, name: '' } };
    }
    return s;
  });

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
          services={finalServices}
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
