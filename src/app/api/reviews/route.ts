import { NextRequest, NextResponse } from 'next/server'
import { getUserIdFromRequest } from '@/src/lib/session'
import {
  getUserReviewsByStatus,
  getReviewCountsByStatus,
  updatePropertyReviewStatus,
  isDatabaseError,
} from '@/src/lib/mongodb-models'
import { errorLogger } from '@/src/lib/error-logger'
import type { ReviewStatus } from '@/src/types/review-workflow'

const VALID_STATUS_TRANSITIONS: Record<ReviewStatus, ReviewStatus[]> = {
  pending_review: ['needs_revision', 'approved', 'rejected'],
  needs_revision: ['pending_review', 'approved', 'rejected'],
  approved: ['sent', 'rejected'],
  rejected: [],
  sent: [],
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'User not authenticated' },
        { status: 401 }
      )
    }

    const status = (request.nextUrl.searchParams.get('status') || undefined) as ReviewStatus | undefined
    const limit = Math.min(parseInt(request.nextUrl.searchParams.get('limit') || '20'), 100)

    const [reviewsResult, countsResult] = await Promise.all([
      getUserReviewsByStatus(userId, status, limit),
      getReviewCountsByStatus(userId),
    ])

    if (isDatabaseError(reviewsResult)) {
      errorLogger.error('Failed to fetch reviews', reviewsResult)
      return NextResponse.json(
        { error: 'FETCH_ERROR', message: 'Failed to fetch reviews' },
        { status: 500 }
      )
    }

    if (isDatabaseError(countsResult)) {
      errorLogger.error('Failed to fetch review counts', countsResult)
      return NextResponse.json(
        { error: 'COUNT_ERROR', message: 'Failed to fetch review counts' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        status,
        reviews: reviewsResult,
        counts: countsResult,
        total: reviewsResult.length,
      },
      { status: 200 }
    )
  } catch (error) {
    errorLogger.error('GET /api/reviews failed', error)
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to fetch reviews' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'User not authenticated' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { reviewId, status: newStatus, reason } = body

    if (!reviewId || !newStatus) {
      return NextResponse.json(
        { error: 'INVALID_INPUT', message: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (!Object.keys(VALID_STATUS_TRANSITIONS).includes(newStatus)) {
      return NextResponse.json(
        { error: 'INVALID_STATUS', message: 'Invalid status value' },
        { status: 400 }
      )
    }

    const result = await updatePropertyReviewStatus(reviewId, userId, newStatus, reason)

    if (isDatabaseError(result)) {
      if (result.code === 'REVIEW_NOT_FOUND') {
        return NextResponse.json(
          { error: 'NOT_FOUND', message: 'Review not found' },
          { status: 404 }
        )
      }
      errorLogger.error('Failed to update review', result)
      return NextResponse.json(
        { error: 'UPDATE_ERROR', message: 'Failed to update review' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Review updated',
        review: result,
      },
      { status: 200 }
    )
  } catch (error) {
    errorLogger.error('PATCH /api/reviews failed', error)
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to update review' },
      { status: 500 }
    )
  }
}
