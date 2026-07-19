import { logErrorSecurely } from '@/src/lib/error-logger'
import type { GoogleOAuthTokens, OAuthError } from '@/src/types/auth'

const GOOGLE_OAUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'
const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
]

export function getGoogleOAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || '',
    redirect_uri: process.env.GOOGLE_REDIRECT_URI || '',
    response_type: 'code',
    scope: SCOPES.join(' '),
    state,
    access_type: 'offline',
    prompt: 'consent',
  })

  return `${GOOGLE_OAUTH_ENDPOINT}?${params.toString()}`
}

export async function exchangeCodeForTokens(
  code: string
): Promise<GoogleOAuthTokens | OAuthError> {
  try {
    const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        redirect_uri: process.env.GOOGLE_REDIRECT_URI || '',
        grant_type: 'authorization_code',
      }).toString(),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        code: 'TOKEN_EXCHANGE_FAILED',
        message: 'Failed to exchange authorization code for tokens',
        description: error.error_description || error.error,
      }
    }

    const data = await response.json()

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || null,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
    }
  } catch (error) {
    logErrorSecurely('exchangeCodeForTokens', error)
    return {
      code: 'TOKEN_EXCHANGE_ERROR',
      message: 'An error occurred while exchanging the authorization code',
      description: 'See logs for details',
    }
  }
}

export async function refreshAccessToken(
  refreshToken: string
): Promise<GoogleOAuthTokens | OAuthError> {
  try {
    const response = await fetch(GOOGLE_TOKEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        refresh_token: refreshToken,
        client_id: process.env.GOOGLE_CLIENT_ID || '',
        client_secret: process.env.GOOGLE_CLIENT_SECRET || '',
        grant_type: 'refresh_token',
      }).toString(),
    })

    if (!response.ok) {
      const error = await response.json()
      return {
        code: 'TOKEN_REFRESH_FAILED',
        message: 'Failed to refresh access token',
        description: error.error_description || error.error,
      }
    }

    const data = await response.json()

    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
    }
  } catch (error) {
    logErrorSecurely('refreshAccessToken', error)
    return {
      code: 'TOKEN_REFRESH_ERROR',
      message: 'An error occurred while refreshing the access token',
      description: 'See logs for details',
    }
  }
}

export function isTokenExpired(expiresAt: number): boolean {
  return Date.now() >= expiresAt - 300000
}

export async function getValidAccessToken(
  tokens: GoogleOAuthTokens
): Promise<string | null> {
  if (!isTokenExpired(tokens.expiresAt)) {
    return tokens.accessToken
  }

  if (!tokens.refreshToken) {
    return null
  }

  const refreshed = await refreshAccessToken(tokens.refreshToken)

  if ('code' in refreshed) {
    return null
  }

  return refreshed.accessToken
}
