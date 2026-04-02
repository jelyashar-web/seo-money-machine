import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'
import { z } from 'zod'

// Validation schema for post creation
const postSchema = z.object({
  title: z.string().min(5).max(200),
  content: z.string().min(100),
  excerpt: z.string().max(160).optional(),
  status: z.enum(['draft', 'review', 'scheduled', 'published']),
  slug: z.string().min(3).max(100),
  category_id: z.string().uuid().optional(),
  tags: z.array(z.string()).optional(),
  meta_title: z.string().max(60).optional(),
  meta_description: z.string().max(160).optional(),
})

/**
 * GET /api/cms/posts
 * Get all posts with optional filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')
    const page = parseInt(searchParams.get('page') || '1')

    const supabase = createClient()

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Build query
    let query = supabase
      .from('posts')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (status) {
      query = query.eq('status', status)
    }

    // Pagination
    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data, error, count } = await query.range(from, to)

    if (error) throw error

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil((count || 0) / limit)
      }
    })
  } catch (error: any) {
    console.error('GET posts error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch posts' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/cms/posts
 * Create a new post
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()

    // Check authentication
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check user role
    const { data: user } = await supabase
      .from('users')
      .select('role')
      .eq('id', session.user.id)
      .single()

    if (!user || !['admin', 'editor', 'author'].includes(user.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      )
    }

    // Parse and validate request body
    const body = await request.json()
    const result = postSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: result.error.issues },
        { status: 400 }
      )
    }

    const postData = result.data

    // Check if slug already exists
    const { data: existing } = await supabase
      .from('posts')
      .select('id')
      .eq('slug', postData.slug)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'A post with this slug already exists' },
        { status: 409 }
      )
    }

    // Calculate word count and reading time
    const wordCount = postData.content.split(/\s+/).length
    const readingTime = Math.ceil(wordCount / 200) // Hebrew reading speed

    // Set published_at if status is published
    const published_at = postData.status === 'published'
      ? new Date().toISOString()
      : null

    // Insert post
    const { data, error } = await supabase
      .from('posts')
      .insert([{
        ...postData,
        author_id: session.user.id,
        word_count: wordCount,
        reading_time_minutes: readingTime,
        published_at,
        seo_title: postData.meta_title || postData.title,
        meta_description: postData.meta_description || postData.excerpt,
      }])
      .select()
      .single()

    if (error) throw error

    // Create revision record for version control
    await supabase.from('post_revisions').insert([{
      post_id: data.id,
      title: data.title,
      content: data.content,
      seo_title: data.seo_title,
      meta_description: data.meta_description,
      created_by: session.user.id,
      change_summary: 'Initial creation'
    }])

    return NextResponse.json(
      { success: true, data },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('POST post error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create post' },
      { status: 500 }
    )
  }
}
