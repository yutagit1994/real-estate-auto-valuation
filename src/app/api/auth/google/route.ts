import { NextRequest, NextResponse } from 'next/server'
import { getGoogleOAuthUrl } from '@/src/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const state = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

    const oauthUrl = getGoogleOAuthUrl(state)

    const response = NextResponse.redirect(oauthUrl)
    response.cookies.set('oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 600,
    })

    return response
  } catch (error) {
    return NextResponse.json(
      {
        error: 'AUTH_INIT_FAILED',
        message: 'Failed to initiate OAuth flow',
      },
      { status: 500 }
    )
  }
}
