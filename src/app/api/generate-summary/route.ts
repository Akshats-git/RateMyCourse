import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { z } from 'zod';
import { generateSummary, isAIServiceConfigured } from '@/lib/ai-service';

const requestSchema = z.object({
  courseId: z.string().uuid(),
  courseCode: z.string().trim().min(1).max(32).regex(/^[A-Za-z0-9 .-]+$/).optional(),
  courseTitle: z.string().trim().min(1).max(200).regex(/^[^\x00-\x1f\x7f]+$/).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const parsed = requestSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid course details' }, { status: 400 });
    }

    const { courseId, courseCode, courseTitle } = parsed.data;
    const supabase = await createClient();

    // Check if AI service is configured
    if (!isAIServiceConfigured()) {
      return NextResponse.json(
        { error: 'AI service not configured' },
        { status: 500 }
      );
    }

    // Fetch reviews for the course
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select('comment, rating_value, difficulty_rating, workload_rating, created_at')
      .eq('target_id', courseId)
      .eq('target_type', 'course')
      .not('comment', 'is', null)
      .order('created_at', { ascending: false })
      .limit(50);

    if (reviewsError) {
      return NextResponse.json(
        { error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    // Use centralized AI service to generate summary
    const safeReviews = reviews || [];

    const result = await generateSummary(
      safeReviews,
      { title: courseTitle, code: courseCode },
      'course'
    );

    if (!result.success) {
      console.error('Summary generation error:', result.error);
      return NextResponse.json(
        { error: 'Failed to generate summary' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      summary: result.data,
      hasReviews: safeReviews.length > 0,
      reviewCount: safeReviews.length
    });

  } catch (error) {
    console.error('Error generating course summary:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
