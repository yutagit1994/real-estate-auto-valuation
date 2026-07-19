import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForTokens } from '@/src/lib/auth'
import { getGoogleUserInfo } from '@/src/lib/google-api'
import { getOrCreateUser, isUserError } from '@/src/lib/user-management'
import { setUserIdCookie } from '@/src/lib/session'
import { logErrorSecurely } from '@/src/lib/error-logger'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    if (error) {
      return NextResponse.json(
        {
          error: 'OAUTH_DENIED',
          message: `OAuth request was denied: ${error}`,
        },
        { status: 400 }
      )
    }

    if (!code) {
      return NextResponse.json(
        {
          error: 'MISSING_CODE',
          message: 'Authorization code not provided',
        },
        { status: 400 }
      )
    }

    const stateCookie = request.cookies.get('oauth_state')?.value
    if (!state || !stateCookie || state !== stateCookie) {
      return NextResponse.json(
        {
          error: 'STATE_MISMATCH',
          message: 'OAuth state validation failed',
        },
        { status: 400 }
      )
    }

    const tokens = await exchangeCodeForTokens(code)

    if ('code' in tokens) {
      return NextResponse.json(
        {
          error: tokens.code,
          message: tokens.message,
          description: tokens.description,
        },
        { status: 400 }
      )
    }

    // Get Google user info
    const googleUserInfo = await getGoogleUserInfo(tokens.accessToken)

    if (!googleUserInfo) {
      return NextResponse.json(
        {
          error: 'USER_INFO_FETCH_ERROR',
          message: 'Failed to fetch Google user info',
        },
        { status: 400 }
      )
    }

    // Create or get user
    const user = await getOrCreateUser(googleUserInfo)

    if (isUserError(user)) {
      return NextResponse.json(user, { status: 400 })
    }

    const response = NextResponse.redirect(new URL('/dashboard', request.nextUrl.origin))

    // Set Gmail tokens (use 'lax' to allow cookies to persist through OAuth redirect)
    response.cookies.set('access_token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: tokens.expiresAt - Date.now(),
    })

    if (tokens.refreshToken) {
      response.cookies.set('refresh_token', tokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60,
      })
    }

    response.cookies.set('token_expires_at', tokens.expiresAt.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: tokens.expiresAt - Date.now(),
    })

    // Set user session
    const userIdCookie = setUserIdCookie(user._id!.toString())
    response.cookies.set(userIdCookie.name, userIdCookie.value, userIdCookie.options)

    response.cookies.set('oauth_state', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })

    return response
  } catch (error) {
    logErrorSecurely('OAuth callback handler', error)
    return NextResponse.json(
      {
        error: 'CALLBACK_ERROR',
        message: 'An error occurred during OAuth callback',
      },
      { status: 500 }
    )
  }
}
