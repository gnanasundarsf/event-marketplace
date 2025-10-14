import { createClientServer } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function CategoriesPage() {
  const supabase = await createClientServer();
  
  // Check if user is authenticated
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    redirect('/auth/login');
  }

  // Fetch all categories
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching categories:', error);
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Categories</h1>
        <p className="text-red-600">Error loading categories. Please try again.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Choose Your Category</h1>
        <p className="text-lg text-[color:var(--muted)]">
          Browse services or add your own service to any category
        </p>
      </div>

      {categories && categories.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <div key={category.id} className="card">
              <h3 className="text-xl font-semibold mb-4">
                {category.name}
              </h3>
              
              <div className="space-y-3">
                <Link
                  href={`/?category=${category.id}`}
                  className="btn w-full text-center block"
                >
                  Browse Services
                </Link>
                
                <Link
                  href={`/services/my?create=1&category_id=${category.id}`}
                  className="btn-ghost w-full text-center block"
                >
                  Add My Service
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center">
          <p className="text-[color:var(--muted)]">No categories available yet.</p>
        </div>
      )}

      <div className="mt-8 text-center">
        <Link href="/" className="text-[color:var(--brand)] hover:underline">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
