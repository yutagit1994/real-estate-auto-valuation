import { NextRequest, NextResponse } from 'next/server'
import { getUserIdFromRequest } from '@/src/lib/session'
import { getPropertyReview, isDatabaseError } from '@/src/lib/mongodb-models'
import { errorLogger } from '@/src/lib/error-logger'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'User not authenticated' },
        { status: 401 }
      )
    }

    const result = await getPropertyReview(params.id, userId)

    if (isDatabaseError(result)) {
      if (result.code === 'REVIEW_NOT_FOUND' || result === null) {
        return NextResponse.json(
          { error: 'NOT_FOUND', message: 'Review not found' },
          { status: 404 }
        )
      }
      errorLogger.error('Failed to fetch review', result)
      return NextResponse.json(
        { error: 'FETCH_ERROR', message: 'Failed to fetch review' },
        { status: 500 }
      )
    }

    if (result === null) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Review not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        review: result,
      },
      { status: 200 }
    )
  } catch (error) {
    errorLogger.error('GET /api/reviews/[id] failed', error)
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch review' },
      { status: 500 }
    )
  }
}
