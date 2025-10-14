import { createClientServer } from '@/lib/supabase/server';
import Link from 'next/link';
import ServiceReloadWrapper from '@/components/ServiceReloadWrapper';

interface Category {
  id: number;
  name: string;
}

interface Service {
  id: number;
  title: string;
  description: string | null;
  base_price: number | null;
  price_unit: string;
  is_active: boolean;
  created_at: string;
  categories: Category;
  users: {
    full_name: string | null;
    email: string;
  };
  profiles: {
    city: string | null;
  } | null;
}

export default async function Home({
  searchParams,
}: {
  searchParams: { category?: string; q?: string; city?: string };
}) {
  const supabase = await createClientServer();

  // Fetch all categories for the filter
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  // Build the services query
  let servicesQuery = supabase
    .from('services')
    .select(`
      *,
      categories (
        id,
        name
      ),
      users (
        full_name,
        email,
        profiles (
          city
        )
      )
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  // Apply filters
  if (searchParams.category) {
    servicesQuery = servicesQuery.eq('category_id', searchParams.category);
  }

  if (searchParams.q) {
    servicesQuery = servicesQuery.or(
      `title.ilike.%${searchParams.q}%,description.ilike.%${searchParams.q}%`
    );
  }

  if (searchParams.city) {
    servicesQuery = servicesQuery.eq('profiles.city', searchParams.city);
  }

  const { data: services, error } = await servicesQuery;

  let servicesList = services || [];
  let servicesFetchError: any = null;
  if (error) {
    servicesFetchError = error;
    console.error('Error fetching services:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));
    servicesList = [];
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Event Marketplace</h1>
        <p className="text-xl text-[color:var(--muted)] mb-8">
          Find the perfect service for your event
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/categories" className="btn">
            Browse Categories
          </Link>
          <Link href="/services/my" className="btn-ghost">
            My Services
          </Link>
        </div>
      </div>

      {/* Filters */}
        <div className="card mb-8">
          <h2 className="text-lg font-semibold mb-4">Filter Services</h2>
          <form method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                id="category"
                name="category"
                defaultValue={searchParams.category || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Categories</option>
                {categories?.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="q" className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <input
                type="text"
                id="q"
                name="q"
                placeholder="Search services..."
                defaultValue={searchParams.q || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City
              </label>
              <input
                type="text"
                id="city"
                name="city"
                placeholder="Enter city..."
                defaultValue={searchParams.city || ''}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
              >
                Filter
              </button>
            </div>
          </form>
        </div>

        {/* Services Grid */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Available Services ({servicesList.length || 0})
          </h2>
          {servicesFetchError && (
            <p className="text-sm text-red-600">There was an issue loading services. Please try again later.</p>
          )}
        </div>

        {servicesList && servicesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesList.map((service) => (
              <div
                key={service.id}
                className="card hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                    {service.title}
                  </h3>
                  <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded-full">
                    {service.categories.name}
                  </span>
                </div>

                {service.description && (
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {service.description}
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Provider:</span>
                    <span className="ml-1">
                      {service.users.full_name || service.users.email}
                    </span>
                  </div>
                  {service.users?.profiles?.city && (
                    <div className="flex items-center text-sm text-gray-600">
                      <span className="font-medium">Location:</span>
                      <span className="ml-1">{service.users.profiles.city}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-lg font-bold text-gray-900">
                    {service.base_price ? (
                      <span>
                        ${service.base_price} / {service.price_unit}
                      </span>
                    ) : (
                      <span className="text-gray-400">Price on request</span>
                    )}
                  </div>
                  <button className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors duration-200 text-sm">
                    Contact Provider
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="card">
              <h3 className="text-lg font-semibold mb-2">
                No services found
              </h3>
              <p className="text-[color:var(--muted)] mb-4">
                {searchParams.category || searchParams.q || searchParams.city
                  ? 'Try adjusting your filters to see more results.'
                  : 'Be the first to add a service to the marketplace!'}
              </p>
              <Link href="/categories" className="btn">
                Browse Categories
              </Link>
            </div>
          </div>
        )}
        {/* client-side listener for service creation broadcasts */}
        <ServiceReloadWrapper />
    </div>
  );
}
