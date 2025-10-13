import { createClientServerActions } from '@/lib/supabase/server-actions';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClientServerActions();
    
    // Check authentication
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, category_id, description, base_price, price_unit } = body;

    // Basic validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    if (!category_id) {
      return NextResponse.json({ error: 'category_id is required' }, { status: 400 });
    }

    // enforce length limits
    if (title.length > 255) {
      return NextResponse.json({ error: 'Title is too long (max 255 chars)' }, { status: 400 });
    }

    const categoryIdNum = parseInt(String(category_id));
    if (isNaN(categoryIdNum) || categoryIdNum <= 0) {
      return NextResponse.json({ error: 'category_id must be a positive integer' }, { status: 400 });
    }

    const basePriceNum = base_price !== undefined && base_price !== null && base_price !== ''
      ? parseInt(String(base_price))
      : null;
    if (basePriceNum !== null && (isNaN(basePriceNum) || basePriceNum < 0)) {
      return NextResponse.json({ error: 'base_price must be a non-negative integer' }, { status: 400 });
    }

    // Get the current user's app user ID
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Verify category exists
    const { data: categoryRow, error: catError } = await supabase
      .from('categories')
      .select('id')
      .eq('id', categoryIdNum)
      .single();

    if (catError || !categoryRow) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    // Create the service
    const { data: service, error: serviceError } = await supabase
      .from('services')
      .insert({
        user_id: userData.id,
        category_id: categoryIdNum,
        title: title.trim(),
        description: description ? String(description).trim() : null,
        base_price: basePriceNum,
        price_unit: price_unit || 'event',
        is_active: true
      })
      .select()
      .single();

    if (serviceError) {
      console.error('Error creating service:', serviceError);
      return NextResponse.json(
        { error: 'Failed to create service' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, service });
  } catch (error) {
    console.error('Error in POST /api/services:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClientServerActions();
    
    // Check authentication
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, title, category_id, description, base_price, price_unit, is_active } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Service ID is required' },
        { status: 400 }
      );
    }

    // Get the current user's app user ID
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Update the service (RLS will ensure only owner can update)
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (category_id !== undefined) updateData.category_id = parseInt(category_id);
    if (description !== undefined) updateData.description = description;
    if (base_price !== undefined) updateData.base_price = base_price ? parseInt(base_price) : null;
    if (price_unit !== undefined) updateData.price_unit = price_unit;
    if (is_active !== undefined) updateData.is_active = is_active;

    const { data: service, error: serviceError } = await supabase
      .from('services')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', userData.id) // Additional safety check
      .select()
      .single();

    if (serviceError) {
      console.error('Error updating service:', serviceError);
      return NextResponse.json(
        { error: 'Failed to update service' },
        { status: 500 }
      );
    }

    if (!service) {
      return NextResponse.json(
        { error: 'Service not found or access denied' },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, service });
  } catch (error) {
    console.error('Error in PUT /api/services:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClientServerActions();
    
    // Check authentication
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Service ID is required' },
        { status: 400 }
      );
    }

    // Get the current user's app user ID
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .single();

    if (userError || !userData) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Delete the service (RLS will ensure only owner can delete)
    const { error: deleteError } = await supabase
      .from('services')
      .delete()
      .eq('id', id)
      .eq('user_id', userData.id); // Additional safety check

    if (deleteError) {
      console.error('Error deleting service:', deleteError);
      return NextResponse.json(
        { error: 'Failed to delete service' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error in DELETE /api/services:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
