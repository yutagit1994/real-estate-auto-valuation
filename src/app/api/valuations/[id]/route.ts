import { NextRequest, NextResponse } from 'next/server'
import { getPropertyValuationHistory, isDatabaseError } from '@/src/lib/mongodb-models'
import { getUserIdFromRequest } from '@/src/lib/session'
import { ObjectId } from 'mongodb'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        {
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
        { status: 401 }
      )
    }

    const { id } = params

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          error: 'INVALID_ID',
          message: 'Invalid property ID format',
        },
        { status: 400 }
      )
    }

    const result = await getPropertyValuationHistory(id, userId)

    if (isDatabaseError(result)) {
      return NextResponse.json(result, { status: 400 })
    }

    // Return the latest valuation if any exist
    const latestValuation = result.length > 0 ? result[0] : null

    return NextResponse.json(
      { success: true, valuation: latestValuation },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to fetch valuation',
      },
      { status: 500 }
    )
  }
}
