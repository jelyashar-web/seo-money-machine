import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase';

const backlinkSchema = z.object({
  url: z.string().url(),
  anchor_text: z.string().min(3).max(200),
  target_post_id: z.string().uuid(),
  price: z.number().min(0),
  buyer_email: z.string().email(),
});

/**
 * Purchase a backlink
 * POST /api/backlinks
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = backlinkSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.issues },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Check if URL already exists
    const { data: existing } = await supabase
      .from('backlinks')
      .select('id')
      .eq('url', result.data.url)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: 'This URL is already registered' },
        { status: 409 }
      );
    }

    // Create backlink request
    const { data, error } = await supabase
      .from('backlinks')
      .insert([{
        ...result.data,
        status: 'pending',
        is_for_sale: true,
      }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json(
      { success: true, data, message: 'Backlink request submitted for approval' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Backlink purchase error:', error);
    return NextResponse.json(
      { error: 'Failed to submit backlink request' },
      { status: 500 }
    );
  }
}

/**
 * Get available backlinks for sale
 * GET /api/backlinks
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('backlinks')
      .select('*, posts(title, slug)')
      .eq('is_for_sale', true)
      .eq('status', 'active')
      .order('domain_authority', { ascending: false });

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Fetch backlinks error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch backlinks' },
      { status: 500 }
    );
  }
}
