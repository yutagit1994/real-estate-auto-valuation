import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  getGoogleOAuthUrl,
  isTokenExpired,
  getValidAccessToken,
} from './auth'

describe('Auth utilities', () => {
  beforeEach(() => {
    process.env.GOOGLE_CLIENT_ID = 'test-client-id'
    process.env.GOOGLE_REDIRECT_URI = 'http://localhost:3000/api/auth/callback'
  })

  afterEach(() => {
    delete process.env.GOOGLE_CLIENT_ID
    delete process.env.GOOGLE_REDIRECT_URI
  })

  describe('getGoogleOAuthUrl', () => {
    it('should return valid OAuth URL with all required parameters', () => {
      const state = 'test-state'
      const url = getGoogleOAuthUrl(state)

      expect(url).toContain('https://accounts.google.com/o/oauth2/v2/auth')
      expect(url).toContain('client_id=test-client-id')
      expect(url).toContain('response_type=code')
      expect(url).toContain('state=test-state')
      expect(url).toContain('access_type=offline')
      expect(url).toContain('scope=')
      expect(url).toContain('gmail.readonly')
      expect(url).toContain('userinfo.email')
    })

    it('should include all required Gmail scopes', () => {
      const url = getGoogleOAuthUrl('state')

      expect(url).toContain('gmail.readonly')
      expect(url).toContain('gmail.compose')
      expect(url).toContain('userinfo.email')
      expect(url).toContain('userinfo.profile')
    })
  })

  describe('isTokenExpired', () => {
    it('should return false for valid token', () => {
      const futureTime = Date.now() + 3600000
      expect(isTokenExpired(futureTime)).toBe(false)
    })

    it('should return true for expired token', () => {
      const pastTime = Date.now() - 1000
      expect(isTokenExpired(pastTime)).toBe(true)
    })

    it('should return true if token expires within 5 minutes', () => {
      const almostExpiredTime = Date.now() + 60000
      expect(isTokenExpired(almostExpiredTime)).toBe(true)
    })

    it('should return false if token expires after 5 minutes', () => {
      const validTime = Date.now() + 600000
      expect(isTokenExpired(validTime)).toBe(false)
    })
  })

  describe('getValidAccessToken', () => {
    it('should return token if not expired', async () => {
      const tokens = {
        accessToken: 'valid-token',
        refreshToken: null,
        expiresAt: Date.now() + 3600000,
      }

      const result = await getValidAccessToken(tokens)
      expect(result).toBe('valid-token')
    })

    it('should return null if token expired and no refresh token', async () => {
      const tokens = {
        accessToken: 'expired-token',
        refreshToken: null,
        expiresAt: Date.now() - 1000,
      }

      const result = await getValidAccessToken(tokens)
      expect(result).toBeNull()
    })
  })
})
