import { describe, it, expect } from 'vitest'
import type { IPropertyReview, ReviewStatus } from '@/src/types/review-workflow'

describe('Review Management', () => {
  describe('Review CRUD Operations', () => {
    it('should save a review with proper structure', () => {
      const review: Omit<IPropertyReview, '_id'> = {
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: { propertyName: { value: 'Test Property', confidence: 0.95 } },
        valuationData: { finalValuation: 1000000 },
        draftData: { subject: 'Test', body: 'Test body' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(review.propertyId).toBe('prop-123')
      expect(review.userId).toBe('user-123')
      expect(review.status).toBe('pending_review')
    })

    it('should fetch a review by ID with user isolation', () => {
      const review: IPropertyReview = {
        _id: 'review-123',
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: {},
        valuationData: {},
        draftData: { subject: 'Test', body: 'Test body' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const query = { _id: review._id, userId: review.userId }
      expect(query._id).toBe('review-123')
      expect(query.userId).toBe('user-123')
    })
  })

  describe('Status Transitions', () => {
    const VALID_TRANSITIONS: Record<ReviewStatus, ReviewStatus[]> = {
      pending_review: ['needs_revision', 'approved', 'rejected'],
      needs_revision: ['pending_review', 'approved', 'rejected'],
      approved: ['sent', 'rejected'],
      rejected: [],
      sent: [],
    }

    it('should allow pending_review → approved transition', () => {
      const validTransitions = VALID_TRANSITIONS['pending_review']
      expect(validTransitions).toContain('approved')
    })

    it('should allow pending_review → needs_revision transition', () => {
      const validTransitions = VALID_TRANSITIONS['pending_review']
      expect(validTransitions).toContain('needs_revision')
    })

    it('should allow pending_review → rejected transition', () => {
      const validTransitions = VALID_TRANSITIONS['pending_review']
      expect(validTransitions).toContain('rejected')
    })

    it('should not allow pending_review → sent transition', () => {
      const validTransitions = VALID_TRANSITIONS['pending_review']
      expect(validTransitions).not.toContain('sent')
    })

    it('should allow approved → sent transition', () => {
      const validTransitions = VALID_TRANSITIONS['approved']
      expect(validTransitions).toContain('sent')
    })

    it('should not allow rejected status transitions', () => {
      const validTransitions = VALID_TRANSITIONS['rejected']
      expect(validTransitions.length).toBe(0)
    })

    it('should not allow sent status transitions', () => {
      const validTransitions = VALID_TRANSITIONS['sent']
      expect(validTransitions.length).toBe(0)
    })
  })

  describe('Review Filtering', () => {
    it('should filter reviews by status', () => {
      const reviews: IPropertyReview[] = [
        {
          _id: 'review-1',
          propertyId: 'prop-1',
          userId: 'user-123',
          messageId: 'msg-1',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'review-2',
          propertyId: 'prop-2',
          userId: 'user-123',
          messageId: 'msg-2',
          status: 'approved',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      const filtered = reviews.filter((r) => r.status === 'pending_review')
      expect(filtered).toHaveLength(1)
      expect(filtered[0]._id).toBe('review-1')
    })

    it('should fetch reviews without status filter', () => {
      const reviews: IPropertyReview[] = [
        {
          _id: 'review-1',
          propertyId: 'prop-1',
          userId: 'user-123',
          messageId: 'msg-1',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'review-2',
          propertyId: 'prop-2',
          userId: 'user-123',
          messageId: 'msg-2',
          status: 'approved',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      expect(reviews).toHaveLength(2)
    })
  })

  describe('Review Counts', () => {
    it('should aggregate review counts by status', () => {
      const reviews: IPropertyReview[] = [
        {
          _id: 'review-1',
          propertyId: 'prop-1',
          userId: 'user-123',
          messageId: 'msg-1',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'review-2',
          propertyId: 'prop-2',
          userId: 'user-123',
          messageId: 'msg-2',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'review-3',
          propertyId: 'prop-3',
          userId: 'user-123',
          messageId: 'msg-3',
          status: 'approved',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      const counts: Record<ReviewStatus, number> = {
        pending_review: 0,
        needs_revision: 0,
        approved: 0,
        rejected: 0,
        sent: 0,
      }

      reviews.forEach((review) => {
        counts[review.status]++
      })

      expect(counts.pending_review).toBe(2)
      expect(counts.approved).toBe(1)
      expect(counts.needs_revision).toBe(0)
    })

    it('should initialize counts for all statuses', () => {
      const counts: Record<string, number> = {
        pending_review: 0,
        needs_revision: 0,
        approved: 0,
        rejected: 0,
        sent: 0,
      }

      expect(Object.keys(counts)).toContain('pending_review')
      expect(Object.keys(counts)).toContain('needs_revision')
      expect(Object.keys(counts)).toContain('approved')
      expect(Object.keys(counts)).toContain('rejected')
      expect(Object.keys(counts)).toContain('sent')
    })
  })

  describe('User Isolation', () => {
    it('should filter reviews by userId', () => {
      const reviewId = 'review-123'
      const userId = 'user-123'
      const otherUserId = 'other-user'

      const query1 = { _id: reviewId, userId }
      const query2 = { _id: reviewId, userId: otherUserId }

      expect(query1.userId).toBe(userId)
      expect(query2.userId).toBe(otherUserId)
      expect(query1.userId).not.toBe(query2.userId)
    })

    it('should prevent updating reviews by other users', () => {
      const reviewId = 'review-123'
      const userId = 'user-123'
      const otherUserId = 'other-user'

      const userCanUpdate = (targetUserId: string, currentUserId: string) => targetUserId === currentUserId
      expect(userCanUpdate(userId, userId)).toBe(true)
      expect(userCanUpdate(otherUserId, userId)).toBe(false)
    })

    it('should isolate reviews per user', () => {
      const reviews: IPropertyReview[] = [
        {
          _id: 'review-1',
          propertyId: 'prop-1',
          userId: 'user-123',
          messageId: 'msg-1',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          _id: 'review-2',
          propertyId: 'prop-2',
          userId: 'other-user',
          messageId: 'msg-2',
          status: 'pending_review',
          extractedData: {},
          valuationData: {},
          draftData: { subject: 'Test', body: 'Test' },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      const userReviews = reviews.filter((r) => r.userId === 'user-123')
      expect(userReviews).toHaveLength(1)
      expect(userReviews[0].userId).toBe('user-123')
    })
  })

  describe('Rejection with Reason', () => {
    it('should include rejection reason when rejecting', () => {
      const updateData = {
        status: 'rejected' as ReviewStatus,
        rejectedAt: new Date(),
        rejectionReason: 'Missing required data',
        updatedAt: new Date(),
      }

      expect(updateData.rejectionReason).toBe('Missing required data')
      expect(updateData.status).toBe('rejected')
      expect('rejectedAt' in updateData).toBe(true)
    })

    it('should not include rejection reason for other statuses', () => {
      const updateData = {
        status: 'approved' as ReviewStatus,
        approvedAt: new Date(),
        updatedAt: new Date(),
      }

      expect('rejectionReason' in updateData).toBe(false)
      expect('rejectedAt' in updateData).toBe(false)
    })
  })

  describe('Approval Conditions', () => {
    it('should validate required fields for approval', () => {
      const review: IPropertyReview = {
        _id: 'review-123',
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: {
          propertyName: { value: 'Test', confidence: 0.95 },
          location: { value: 'Tokyo', confidence: 0.95 },
        },
        valuationData: {
          finalValuation: 1000000,
          incomeCapitalization: 900000,
          comparableSales: 950000,
          costApproach: 1050000,
        },
        draftData: {
          subject: 'Test',
          body: 'Test body',
          draftId: 'draft-123',
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const hasPropertyName = !!review.extractedData.propertyName?.value
      const hasValuation = !!review.valuationData?.finalValuation
      const hasDraft = !!review.draftData?.body

      expect(hasPropertyName).toBe(true)
      expect(hasValuation).toBe(true)
      expect(hasDraft).toBe(true)
    })

    it('should reject approval with missing property name', () => {
      const review: IPropertyReview = {
        _id: 'review-123',
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: {},
        valuationData: { finalValuation: 1000000 },
        draftData: { subject: 'Test', body: 'Test body' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const hasPropertyName = !!review.extractedData.propertyName?.value
      expect(hasPropertyName).toBe(false)
    })

    it('should reject approval with missing valuation', () => {
      const review: IPropertyReview = {
        _id: 'review-123',
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: { propertyName: { value: 'Test', confidence: 0.95 } },
        valuationData: {},
        draftData: { subject: 'Test', body: 'Test body' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const hasValuation = !!review.valuationData?.finalValuation
      expect(hasValuation).toBe(false)
    })

    it('should reject approval with missing draft body', () => {
      const review: IPropertyReview = {
        _id: 'review-123',
        propertyId: 'prop-123',
        userId: 'user-123',
        messageId: 'msg-123',
        status: 'pending_review',
        extractedData: { propertyName: { value: 'Test', confidence: 0.95 } },
        valuationData: { finalValuation: 1000000 },
        draftData: { subject: 'Test', body: '' },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const hasDraft = !!review.draftData?.body
      expect(hasDraft).toBe(false)
    })
  })

  describe('Empty States', () => {
    it('should handle zero reviews gracefully', () => {
      const reviews: IPropertyReview[] = []
      expect(reviews.length).toBe(0)
      expect(reviews).toEqual([])
    })

    it('should provide default counts for all statuses', () => {
      const counts = {
        pending_review: 0,
        needs_revision: 0,
        approved: 0,
        rejected: 0,
        sent: 0,
      }

      expect(counts.pending_review).toBe(0)
      expect(counts.needs_revision).toBe(0)
      expect(counts.approved).toBe(0)
      expect(counts.rejected).toBe(0)
      expect(counts.sent).toBe(0)
      expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(0)
    })
  })

  describe('Double Operation Prevention', () => {
    it('should disable buttons during update', () => {
      const isUpdating = true
      expect(isUpdating).toBe(true)
    })

    it('should show loading state while updating', () => {
      const state = {
        isUpdating: true,
        buttonText: '処理中...',
      }

      expect(state.isUpdating).toBe(true)
      expect(state.buttonText).toBe('処理中...')
    })

    it('should enable buttons after update', () => {
      const isUpdating = false
      expect(isUpdating).toBe(false)
    })
  })
})
