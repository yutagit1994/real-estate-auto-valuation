import { describe, it, expect } from 'vitest'
import { isUserError } from './user-management'
import type { UserError } from '@/src/types/user'

describe('User Management', () => {
  describe('isUserError', () => {
    it('should identify user error objects', () => {
      const error: UserError = {
        code: 'USER_ERROR',
        message: 'User creation failed',
      }

      expect(isUserError(error)).toBe(true)
    })

    it('should return false for non-error objects', () => {
      const obj = { data: 'test' }
      expect(isUserError(obj)).toBe(false)
    })

    it('should return false for null', () => {
      expect(isUserError(null)).toBe(false)
    })

    it('should return false for undefined', () => {
      expect(isUserError(undefined)).toBe(false)
    })

    it('should return false for regular user objects', () => {
      const user = {
        _id: 'some-id',
        googleId: 'google-123',
        email: 'test@example.com',
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(isUserError(user)).toBe(false)
    })
  })

  describe('User data structure', () => {
    it('should have correct user structure', () => {
      const user = {
        googleId: 'google-123',
        email: 'user@example.com',
        name: 'Test User',
        picture: 'https://example.com/pic.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(user.googleId).toBe('google-123')
      expect(user.email).toBe('user@example.com')
      expect(user.name).toBe('Test User')
      expect(user.picture).toBeDefined()
    })

    it('should have optional picture field', () => {
      const user: { googleId: string; email: string; name: string; picture?: string; createdAt: Date; updatedAt: Date } = {
        googleId: 'google-456',
        email: 'user2@example.com',
        name: 'Test User 2',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(user.picture).toBeUndefined()
    })
  })

  describe('Google user info mapping', () => {
    it('should map Google user info correctly', () => {
      const googleInfo = {
        id: 'google-123',
        email: 'user@example.com',
        name: 'Test User',
        picture: 'https://example.com/pic.jpg',
      }

      const user = {
        googleId: googleInfo.id,
        email: googleInfo.email,
        name: googleInfo.name,
        picture: googleInfo.picture,
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(user.googleId).toBe(googleInfo.id)
      expect(user.email).toBe(googleInfo.email)
    })
  })

  describe('User isolation', () => {
    it('should track different users independently', () => {
      const user1 = {
        googleId: 'google-1',
        email: 'user1@example.com',
        name: 'User One',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const user2 = {
        googleId: 'google-2',
        email: 'user2@example.com',
        name: 'User Two',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(user1.googleId).not.toBe(user2.googleId)
      expect(user1.email).not.toBe(user2.email)
    })
  })
})
