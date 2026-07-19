import { NextRequest, NextResponse } from 'next/server'
import { getUserIdFromRequest } from '@/src/lib/session'
import { getProcessingLimitForDate, isDatabaseError } from '@/src/lib/mongodb-models'
import { logErrorSecurely } from '@/src/lib/error-logger'

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'User not authenticated' },
        { status: 401 }
      )
    }

    const today = new Date().toISOString().split('T')[0]
    const limitData = await getProcessingLimitForDate(userId, today)

    if (!limitData || isDatabaseError(limitData)) {
      return NextResponse.json(
        {
          success: true,
          today,
          processedCount: 0,
          maxPerDay: 20,
          openaiTokensUsed: 0,
          openaiLimitPerDay: 2000000,
          percentageUsed: 0,
        },
        { status: 200 }
      )
    }

    const limit = limitData
    const percentageUsed = Math.round((limit.openaiTotalTokens / limit.limitPerDay) * 100)

    return NextResponse.json(
      {
        success: true,
        today,
        processedCount: limit.processedCount,
        maxPerDay: limit.limitPerDay,
        openaiTokensUsed: limit.openaiTotalTokens,
        openaiLimitPerDay: limit.limitPerDay,
        openaiInputTokens: limit.openaiInputTokens,
        openaiOutputTokens: limit.openaiOutputTokens,
        percentageUsed,
      },
      { status: 200 }
    )
  } catch (error) {
    logErrorSecurely('batch-status', error)
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to get batch status' },
      { status: 500 }
    )
  }
}
