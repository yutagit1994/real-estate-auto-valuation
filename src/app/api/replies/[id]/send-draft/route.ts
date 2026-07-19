import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { getReplyDraft, isDatabaseError } from '@/src/lib/mongodb-models'
import { getUserIdFromRequest } from '@/src/lib/session'
import { getValidAccessToken } from '@/src/lib/auth'
import { createGmailDraft } from '@/src/lib/gmail-draft'
import { isGmailDraftError } from '@/src/types/gmail-draft'

interface RouteParams {
  params: {
    id: string
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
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
          message: 'Invalid reply draft ID format',
        },
        { status: 400 }
      )
    }

    // Fetch reply draft
    const draftResult = await getReplyDraft(id, userId)

    if (isDatabaseError(draftResult)) {
      return NextResponse.json(draftResult, { status: 400 })
    }

    if (!draftResult) {
      return NextResponse.json(
        {
          error: 'NOT_FOUND',
          message: 'Reply draft not found',
        },
        { status: 404 }
      )
    }

    // Get valid access token from cookies
    const accessTokenCookie = request.cookies.get('access_token')?.value
    const refreshTokenCookie = request.cookies.get('refresh_token')?.value
    const expiresAtCookie = request.cookies.get('token_expires_at')?.value

    if (!accessTokenCookie || !expiresAtCookie) {
      return NextResponse.json(
        {
          error: 'NO_ACCESS_TOKEN',
          message: 'Gmail access token not available',
        },
        { status: 401 }
      )
    }

    const tokens = {
      accessToken: accessTokenCookie,
      refreshToken: refreshTokenCookie || null,
      expiresAt: parseInt(expiresAtCookie, 10),
    }

    const accessToken = await getValidAccessToken(tokens)

    if (!accessToken) {
      return NextResponse.json(
        {
          error: 'INVALID_TOKEN',
          message: 'Gmail access token is invalid or expired',
        },
        { status: 401 }
      )
    }

    // Create Gmail draft - get recipient from request body or use null (reply-all behavior)
    const body = await request.json().catch(() => ({}))
    const { recipientEmail } = body as { recipientEmail?: string }

    const gmailDraftResult = await createGmailDraft({
      threadId: draftResult.threadId,
      originalMessageId: draftResult.gmailMessageId,
      recipientEmail: recipientEmail || null,
      subject: draftResult.subject,
      body: draftResult.body,
      accessToken,
    })

    if (isGmailDraftError(gmailDraftResult)) {
      return NextResponse.json(
        {
          error: gmailDraftResult.code,
          message: gmailDraftResult.message,
          details: gmailDraftResult.details,
        },
        { status: 400 }
      )
    }

    // Return result without storing (draft remains in "draft" state)
    // The user can manually send from Gmail
    return NextResponse.json(
      {
        success: true,
        message:
          'Draft saved to Gmail successfully. Please review and send from Gmail.',
        draft: {
          replyDraftId: draftResult._id?.toString(),
          gmailDraftId: gmailDraftResult.draftId,
          gmailMessageId: gmailDraftResult.messageId,
          threadId: gmailDraftResult.threadId,
          status: 'draft',
          subject: draftResult.subject,
          note: 'This draft is now available in your Gmail Drafts folder. Review before sending.',
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Draft send error:', error)
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to save draft to Gmail',
      },
      { status: 500 }
    )
  }
}
