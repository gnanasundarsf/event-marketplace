// Run with: node scripts/seed-services.js
// Requires environment variables: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY

const { createClient } = require('@supabase/supabase-js');

async function main() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment');
    process.exit(1);
  }

  const supabase = createClient(url, key);

  // Get some categories
  const { data: categories } = await supabase.from('categories').select('id, name').limit(10);
  if (!categories || categories.length === 0) {
    console.error('No categories found in the database. Please create categories first.');
    process.exit(1);
  }

  // Get a user to assign services to (take the first user)
  const { data: users } = await supabase.from('users').select('id').limit(1);
  if (!users || users.length === 0) {
    console.error('No users found. Please ensure at least one app user exists.');
    process.exit(1);
  }

  const userId = users[0].id;

  const sampleServices = [
    {
      title: 'Venue Decoration',
      description: 'Full venue decoration for weddings and corporate events',
      category_id: categories[0].id,
      base_price: 500,
      price_unit: 'event',
    },
    {
      title: 'Photography Package',
      description: 'Professional photography for events - packages available',
      category_id: categories[Math.min(1, categories.length -1)].id,
      base_price: 800,
      price_unit: 'event',
    },
    {
      title: 'DJ & Sound',
      description: 'DJ and sound system rental for parties and events',
      category_id: categories[Math.min(2, categories.length -1)].id,
      base_price: 300,
      price_unit: 'event',
    }
  ];

  for (const svc of sampleServices) {
    const { data, error } = await supabase.from('services').insert({
      user_id: userId,
      category_id: svc.category_id,
      title: svc.title,
      description: svc.description,
      base_price: svc.base_price,
      price_unit: svc.price_unit,
      is_active: true,
    }).select().single();

    if (error) {
      console.error('Failed to create service', svc.title, error);
    } else {
      console.log('Created service:', data.title, 'id:', data.id);
    }
  }

  console.log('Seeding completed');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});