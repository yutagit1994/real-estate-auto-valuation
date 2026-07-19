import { NextRequest, NextResponse } from 'next/server'
import { fetchGmailMessages } from '@/src/lib/gmail'
import { getValidAccessToken } from '@/src/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const accessToken = request.cookies.get('access_token')?.value
    const tokenExpiresAt = request.cookies.get('token_expires_at')?.value
    const refreshToken = request.cookies.get('refresh_token')?.value

    if (!accessToken) {
      return NextResponse.json(
        {
          error: 'UNAUTHORIZED',
          message: 'Access token not found. Please authenticate first.',
        },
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
        {
          error: 'TOKEN_EXPIRED',
          message: 'Access token expired and cannot be refreshed.',
        },
        { status: 401 }
      )
    }

    const maxResults = parseInt(request.nextUrl.searchParams.get('maxResults') || '10')
    const messages = await fetchGmailMessages(validToken, Math.min(maxResults, 100))

    if ('code' in messages) {
      return NextResponse.json(
        {
          error: messages.code,
          message: messages.message,
          description: messages.description,
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      success: true,
      messages,
      count: messages.length,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'An error occurred while fetching messages',
      },
      { status: 500 }
    )
  }
}
