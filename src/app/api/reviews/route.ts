import { NextRequest, NextResponse } from 'next/server'
import { getUserIdFromRequest } from '@/src/lib/session'

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'User not authenticated' },
        { status: 401 }
      )
    }

    const status = request.nextUrl.searchParams.get('status') || 'pending_review'
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '20')

    return NextResponse.json(
      {
        success: true,
        status,
        limit,
        reviews: [],
        total: 0,
      },
      { status: 200 }
    )
  } catch (error) {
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
    const { reviewId, status, reason } = body

    if (!reviewId || !status) {
      return NextResponse.json(
        { error: 'INVALID_INPUT', message: 'Missing required fields' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Review updated',
        reviewId,
        status,
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to update review' },
      { status: 500 }
    )
  }
}
