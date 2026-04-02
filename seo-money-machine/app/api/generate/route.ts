import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generatePost } from '@/ai/writer';

const generateSchema = z.object({
  title: z.string().min(5).max(200),
  keywords: z.array(z.string()).min(1).max(10),
  tone: z.enum(['professional', 'casual', 'educational']).default('educational'),
  wordCount: z.number().min(300).max(3000).default(800),
});

/**
 * API Route for manual content generation
 * POST /api/generate
 */
export async function POST(request: NextRequest) {
  try {
    // Rate limiting check (simplified - use Redis in production)
    const clientIp = request.ip || 'unknown';
    console.log(`Generation request from: ${clientIp}`);

    const body = await request.json();
    const result = generateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: result.error.issues },
        { status: 400 }
      );
    }

    const { title, keywords, tone, wordCount } = result.data;

    // Generate content using AI
    const post = await generatePost(title, keywords, {
      tone,
      wordCount,
    });

    return NextResponse.json({
      success: true,
      data: post,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate content', message: (error as Error).message },
      { status: 500 }
    );
  }
}

/**
 * Health check endpoint
 * GET /api/generate
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    endpoint: '/api/generate',
    methods: ['POST'],
    models: ['kimi-k2.5', 'deepseek-v3.2', 'qwen3-next:80b'],
  });
}
