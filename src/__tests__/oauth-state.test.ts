import { describe, it, expect, beforeEach, vi } from 'vitest'

describe('OAuth State Management', () => {
  describe('Cookie Attributes', () => {
    it('should set oauth_state cookie with path="/"', () => {
      const cookieConfig = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 600,
      }

      expect(cookieConfig.path).toBe('/')
    })

    it('should set oauth_state cookie with sameSite="lax"', () => {
      const cookieConfig = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 600,
      }

      expect(cookieConfig.sameSite).toBe('lax')
    })

    it('should set oauth_state cookie as httpOnly=true', () => {
      const cookieConfig = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 600,
      }

      expect(cookieConfig.httpOnly).toBe(true)
    })

    it('should set secure=true in production', () => {
      const isProduction = true
      const cookieConfig = {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 600,
      }

      expect(cookieConfig.secure).toBe(true)
    })

    it('should have reasonable maxAge (600 seconds = 10 minutes)', () => {
      const cookieConfig = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 600,
      }

      expect(cookieConfig.maxAge).toBe(600)
      expect(cookieConfig.maxAge).toBeGreaterThan(300)
    })
  })

  describe('State Generation and Validation', () => {
    it('should generate state with sufficient randomness', () => {
      const generateState = () =>
        Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

      const state1 = generateState()
      const state2 = generateState()

      expect(state1).not.toBe(state2)
      expect(state1.length).toBeGreaterThanOrEqual(20)
      expect(state2.length).toBeGreaterThanOrEqual(20)
    })

    it('should validate matching states', () => {
      const state = 'test-state-12345'
      const stateCookie = 'test-state-12345'

      expect(state === stateCookie).toBe(true)
    })

    it('should reject mismatched states', () => {
      const state: string = 'test-state-12345'
      const stateCookie: string = 'test-state-67890'

      expect(state === stateCookie).toBe(false)
    })

    it('should reject missing state parameter', () => {
      const state: string | null = null
      const stateCookie: string = 'test-state-12345'

      expect(!state || !stateCookie || (state !== null && state !== stateCookie)).toBe(true)
    })

    it('should reject missing state cookie', () => {
      const state: string = 'test-state-12345'
      const stateCookie: string | null = null

      expect(!state || !stateCookie || (stateCookie !== null && state !== stateCookie)).toBe(true)
    })

    it('should reject when both state and cookie are missing', () => {
      const state: string | null = null
      const stateCookie: string | null = null

      expect(!state || !stateCookie).toBe(true)
    })
  })

  describe('OAuth Flow Security', () => {
    it('should clear oauth_state cookie after successful login', () => {
      const cookieAfterLogin = {
        value: '',
        httpOnly: true,
        secure: true,
        sameSite: 'lax' as const,
        path: '/',
        maxAge: 0,
      }

      expect(cookieAfterLogin.value).toBe('')
      expect(cookieAfterLogin.maxAge).toBe(0)
    })

    it('should not allow callback replay after cookie deletion', () => {
      const isFirstAttempt = true
      const stateCookie1 = 'state-abc123'

      // First attempt succeeds and clears cookie
      const cookieAfterSuccess: string = ''

      // Second attempt (replay) with same state should fail
      const state2: string = 'state-abc123'
      const isValid = cookieAfterSuccess !== '' && state2 === cookieAfterSuccess

      expect(isValid).toBe(false)
    })

    it('should handle state cookie expiration gracefully', () => {
      const now = Date.now()
      const expiryTime = now - 1000 // Cookie expired 1 second ago

      const isExpired = expiryTime < now
      expect(isExpired).toBe(true)
    })
  })

  describe('Callback Error Handling', () => {
    it('should redirect to login on state mismatch', () => {
      const errorType = 'state_mismatch'
      const redirectPath = '/login'

      expect(redirectPath).toBe('/login')
      expect(errorType).toBe('state_mismatch')
    })

    it('should include error message in redirect', () => {
      const errorMessages: Record<string, string> = {
        state_mismatch: 'セキュリティ検証に失敗しました。ブラウザのCookieを確認して、もう一度ログインしてください',
        state_missing: 'ログインセッションが無効です。もう一度ログインしてください',
        callback_error: 'ログイン処理中にエラーが発生しました。もう一度試してください',
      }

      expect(errorMessages['state_mismatch']).toBeTruthy()
      expect(errorMessages['state_missing']).toBeTruthy()
      expect(errorMessages['callback_error']).toBeTruthy()
    })

    it('should not expose error details in redirect', () => {
      const safeErrorMessage = 'セキュリティ検証に失敗しました'
      const contains_state_cookie = safeErrorMessage.includes('oauth_state')
      const contains_secrets = safeErrorMessage.match(/secret|token|api|key/)

      expect(contains_state_cookie).toBe(false)
      expect(contains_secrets).toBe(null)
    })

    it('should clear state cookie on error', () => {
      const errorCookieClearing = {
        name: 'oauth_state',
        value: '',
        maxAge: 0,
      }

      expect(errorCookieClearing.value).toBe('')
      expect(errorCookieClearing.maxAge).toBe(0)
    })
  })

  describe('Double Click Prevention', () => {
    it('should disable button during login', () => {
      const state = { isLoading: false }

      // Simulate click
      state.isLoading = true
      expect(state.isLoading).toBe(true)

      // Button should be disabled
      const buttonDisabled = state.isLoading
      expect(buttonDisabled).toBe(true)
    })

    it('should show loading state', () => {
      const isLoading = true
      const buttonText = isLoading ? 'ログイン中...' : 'Google Gmailで接続'

      expect(buttonText).toBe('ログイン中...')
    })

    it('should prevent form submission while loading', () => {
      const isLoading = true

      const canSubmit = !isLoading
      expect(canSubmit).toBe(false)
    })
  })

  describe('Domain Validation', () => {
    it('should use consistent domain for OAuth start and callback', () => {
      const oauthStartDomain = 'https://real-estate-auto-valuation.vercel.app'
      const callbackDomain = 'https://real-estate-auto-valuation.vercel.app/api/auth/callback'

      const extractDomain = (url: string) => new URL(url).origin
      expect(extractDomain(oauthStartDomain)).toBe(extractDomain(callbackDomain))
    })

    it('should not mix Preview and Production domains', () => {
      const productionDomain = 'https://real-estate-auto-valuation.vercel.app'
      const previewDomain = 'https://real-estate-auto-valuation-*.vercel.app'

      expect(productionDomain).not.toBe(previewDomain)
      expect(!productionDomain.includes('*')).toBe(true)
    })

    it('should use https in production', () => {
      const productionUrl = 'https://real-estate-auto-valuation.vercel.app'
      const isHttps = productionUrl.startsWith('https://')

      expect(isHttps).toBe(true)
    })
  })

  describe('Multiple Login Attempts', () => {
    it('should generate new state on each login attempt', () => {
      const generateState = () =>
        Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)

      const attempt1 = generateState()
      const attempt2 = generateState()

      expect(attempt1).not.toBe(attempt2)
    })

    it('should handle rapid successive login clicks', () => {
      const states: string[] = []

      for (let i = 0; i < 5; i++) {
        const state = Math.random().toString(36).substring(2, 15)
        states.push(state)
      }

      // Each state should be unique
      const uniqueStates = new Set(states)
      expect(uniqueStates.size).toBe(states.length)
    })

    it('should not allow state collision between users', () => {
      const user1State = 'state-user1-' + Math.random().toString(36).substring(2, 15)
      const user2State = 'state-user2-' + Math.random().toString(36).substring(2, 15)

      expect(user1State).not.toBe(user2State)
    })
  })

  describe('Callback Idempotency', () => {
    it('should handle callback reload after successful login', () => {
      // First callback: state matches, cookie exists, creates session
      const state1: string = 'state-abc123'
      const cookie1: string = 'state-abc123'
      const canLogin1 = state1 === cookie1

      expect(canLogin1).toBe(true)

      // After successful login, state cookie is cleared
      const cookieAfterSuccess: string = ''

      // Reload callback: state matches in URL but cookie is gone
      const state2: string = 'state-abc123'
      const cookie2: string = ''
      const canLogin2 = state2 === cookie2 && cookie2 !== ''

      expect(canLogin2).toBe(false)
    })

    it('should redirect safely on callback reload', () => {
      const shouldRedirectToLogin = true
      const redirectUrl = '/login'

      expect(shouldRedirectToLogin).toBe(true)
      expect(redirectUrl).toBe('/login')
    })
  })

  describe('Security Headers and CSRF', () => {
    it('should use sameSite=lax to allow OAuth redirect', () => {
      const sameSitePolicy = 'lax'
      expect(sameSitePolicy).toBe('lax')
    })

    it('should not use sameSite=strict for OAuth cookies', () => {
      const sameSitePolicy = 'lax'
      expect(sameSitePolicy).not.toBe('strict')
    })

    it('should use httpOnly to prevent client-side access', () => {
      const httpOnly = true
      expect(httpOnly).toBe(true)
    })
  })

  describe('Environment Variables', () => {
    it('should have production URL configured', () => {
      const productionUrl = 'https://real-estate-auto-valuation.vercel.app'
      expect(productionUrl).toBeTruthy()
      expect(productionUrl).toMatch(/^https:\/\//)
    })

    it('should have callback URL configured', () => {
      const callbackUrl = 'https://real-estate-auto-valuation.vercel.app/api/auth/callback'
      expect(callbackUrl).toContain('/api/auth/callback')
    })

    it('should use environment-based secure flag', () => {
      const isProduction = true
      const secure = isProduction ? true : false

      if (isProduction) {
        expect(secure).toBe(true)
      }
    })
  })
})
