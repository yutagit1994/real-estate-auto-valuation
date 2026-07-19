import { NextRequest, NextResponse } from 'next/server'
import { processBatch, DEFAULT_CONFIG } from '@/src/lib/gmail-batch'
import { getUserIdFromRequest } from '@/src/lib/session'
import { getValidAccessToken } from '@/src/lib/auth'
import { logErrorSecurely } from '@/src/lib/error-logger'
import { getProcessingLimitForDate } from '@/src/lib/mongodb-models'
import type { BatchProcessingConfig } from '@/src/types/batch-processing'

const BATCH_CONFIG: BatchProcessingConfig = {
  maxPerRun: parseInt(process.env.BATCH_MAX_PER_RUN || String(DEFAULT_CONFIG.maxPerRun)),
  maxPerDay: parseInt(process.env.BATCH_MAX_PER_DAY || String(DEFAULT_CONFIG.maxPerDay)),
  maxPerMonth: parseInt(process.env.BATCH_MAX_PER_MONTH || String(DEFAULT_CONFIG.maxPerMonth)),
  openaiLimitPerDay: parseInt(process.env.OPENAI_LIMIT_PER_DAY || String(DEFAULT_CONFIG.openaiLimitPerDay)),
  openaiLimitPerMonth: parseInt(process.env.OPENAI_LIMIT_PER_MONTH || String(DEFAULT_CONFIG.openaiLimitPerMonth)),
}

export async function POST(request: NextRequest) {
  try {
    // Verify CRON_SECRET if it's from Vercel Cron
    const cronSecret = request.headers.get('authorization')?.replace('Bearer ', '')
    const isCronRequest = request.headers.get('user-agent')?.includes('vercel')

    if (isCronRequest && process.env.CRON_SECRET) {
      if (!cronSecret || cronSecret !== process.env.CRON_SECRET) {
        return NextResponse.json(
          { error: 'UNAUTHORIZED', message: 'Invalid CRON_SECRET' },
          { status: 401 }
        )
      }
    }

    // Get user ID (for non-cron requests)
    let userId: string | null = null
    if (!isCronRequest) {
      userId = await getUserIdFromRequest(request)
      if (!userId) {
        return NextResponse.json(
          { error: 'UNAUTHORIZED', message: 'User not authenticated' },
          { status: 401 }
        )
      }
    }

    // For cron requests, we need to process all users with pending emails
    // For now, we'll process the authenticated user
    if (!userId && isCronRequest) {
      return NextResponse.json(
        { error: 'NOT_IMPLEMENTED', message: 'Cron processing for all users not yet implemented' },
        { status: 501 }
      )
    }

    // Get access token
    const accessToken = request.cookies.get('access_token')?.value
    const tokenExpiresAt = request.cookies.get('token_expires_at')?.value
    const refreshToken = request.cookies.get('refresh_token')?.value

    if (!accessToken) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'Gmail access token not found' },
        { status: 401 }
      )
    }

    const expiresAt = parseInt(tokenExpiresAt || '0')
    const tokens = {
      accessToken,
      refreshToken: refreshToken || null,
      expiresAt,
    }

    const validToken = await getValidAccessToken(tokens)
    if (!validToken) {
      return NextResponse.json(
        { error: 'TOKEN_EXPIRED', message: 'Gmail access token expired' },
        { status: 401 }
      )
    }

    // Process batch
    const result = await processBatch(validToken, userId!, BATCH_CONFIG)

    return NextResponse.json(
      {
        success: true,
        batchId: result.batchId,
        processedCount: result.processedCount,
        succeededCount: result.succeededCount,
        reviewCount: result.reviewCount,
        failedCount: result.failedCount,
        skippedCount: result.skippedCount,
        totalTokensUsed: result.totalTokensUsed,
        timestamp: result.timestamp,
        details: result.details.map((d) => ({
          messageId: d.messageId,
          status: d.status,
          error: d.error,
          requiresReview: d.requiresReview,
          reviewReason: d.reviewReason,
        })),
      },
      { status: 200 }
    )
  } catch (error) {
    logErrorSecurely('batch-process-properties', error)
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'An error occurred during batch processing',
      },
      { status: 500 }
    )
  }
}
