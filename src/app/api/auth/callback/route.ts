import { NextRequest, NextResponse } from 'next/server'
import { exchangeCodeForTokens } from '@/src/lib/auth'
import { getGoogleUserInfo } from '@/src/lib/google-api'
import { getOrCreateUser, isUserError } from '@/src/lib/user-management'
import { setUserIdCookie } from '@/src/lib/session'
import { logErrorSecurely } from '@/src/lib/error-logger'

function redirectToLoginWithError(origin: string, errorType: string): NextResponse {
  const errorMessages: Record<string, string> = {
    'oauth_denied': 'Googleログインがキャンセルされました',
    'missing_code': 'ログイン処理に失敗しました。もう一度試してください',
    'state_mismatch': 'セキュリティ検証に失敗しました。ブラウザのCookieを確認して、もう一度ログインしてください',
    'state_missing': 'ログインセッションが無効です。もう一度ログインしてください',
    'user_fetch_error': 'ユーザー情報の取得に失敗しました',
    'callback_error': 'ログイン処理中にエラーが発生しました。もう一度試してください',
  }

  const message = errorMessages[errorType] || 'ログイン処理に失敗しました'
  const encodedError = encodeURIComponent(message)
  const loginUrl = new URL('/login', origin)
  loginUrl.searchParams.set('error', encodedError)

  const response = NextResponse.redirect(loginUrl)

  response.cookies.set('oauth_state', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })

  return response
}

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin
  const searchParams = request.nextUrl.searchParams
  const code = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  try {
    if (error) {
      logErrorSecurely('OAuth denied by user', { error })
      return redirectToLoginWithError(origin, 'oauth_denied')
    }

    if (!code) {
      logErrorSecurely('OAuth code missing', { state })
      return redirectToLoginWithError(origin, 'missing_code')
    }

    const stateCookie = request.cookies.get('oauth_state')?.value

    if (!state) {
      logErrorSecurely('OAuth state parameter missing', {})
      return redirectToLoginWithError(origin, 'state_missing')
    }

    if (!stateCookie) {
      logErrorSecurely('OAuth state cookie missing', {})
      return redirectToLoginWithError(origin, 'state_missing')
    }

    if (state !== stateCookie) {
      logErrorSecurely('OAuth state mismatch', { hasState: !!state, hasCookie: !!stateCookie })
      return redirectToLoginWithError(origin, 'state_mismatch')
    }

    const tokens = await exchangeCodeForTokens(code)

    if ('code' in tokens) {
      logErrorSecurely('Token exchange failed', { code: tokens.code })
      return redirectToLoginWithError(origin, 'callback_error')
    }

    const googleUserInfo = await getGoogleUserInfo(tokens.accessToken)

    if (!googleUserInfo) {
      logErrorSecurely('Google user info fetch failed', {})
      return redirectToLoginWithError(origin, 'user_fetch_error')
    }

    const user = await getOrCreateUser(googleUserInfo)

    if (isUserError(user)) {
      logErrorSecurely('User creation/fetch failed', { code: user.code })
      return redirectToLoginWithError(origin, 'callback_error')
    }

    const response = NextResponse.redirect(new URL('/dashboard', origin))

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
    return redirectToLoginWithError(origin, 'callback_error')
  }
}
