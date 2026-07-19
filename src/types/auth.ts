export interface GoogleOAuthTokens {
  accessToken: string
  refreshToken: string | null
  expiresAt: number
}

export interface GoogleUser {
  id: string
  email: string
  name: string
  picture?: string
}

export interface AuthSession {
  user: GoogleUser
  tokens: GoogleOAuthTokens
}

export interface OAuthError {
  code: string
  message: string
  description?: string
}
