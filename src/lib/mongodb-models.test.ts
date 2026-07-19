import { describe, it, expect } from 'vitest'
import { isDatabaseError } from './mongodb-models'
import type { IProperty, IValuation, DatabaseError } from '@/src/types/mongodb-models'

describe('MongoDB Models', () => {
  describe('isDatabaseError', () => {
    it('should identify database error objects', () => {
      const error: DatabaseError = {
        code: 'TEST_ERROR',
        message: 'Test error message',
      }

      expect(isDatabaseError(error)).toBe(true)
    })

    it('should return false for non-error objects', () => {
      const obj = { data: 'test' }
      expect(isDatabaseError(obj)).toBe(false)
    })

    it('should return false for null', () => {
      expect(isDatabaseError(null)).toBe(false)
    })

    it('should return false for undefined', () => {
      expect(isDatabaseError(undefined)).toBe(false)
    })

    it('should identify error with details', () => {
      const error: DatabaseError = {
        code: 'TEST_ERROR',
        message: 'Test error',
        details: 'Additional details',
      }

      expect(isDatabaseError(error)).toBe(true)
    })
  })

  describe('Property model structure', () => {
    it('should have correct IProperty structure', () => {
      const property: Omit<IProperty, '_id'> = {
        userId: 'user-123',
        emailMessageId: 'msg-123',
        threadId: 'thread-123',
        propertyType: 'apartment',
        address: '東京都渋谷区',
        price: 50000000,
        extractedFields: {
          propertyType: { value: '一棟アパート', source: 'email', confidence: 0.9, rawText: '一棟アパート' },
          propertyName: { value: null, source: 'missing', confidence: 0, rawText: null },
          location: { value: '東京都渋谷区', source: 'email', confidence: 0.95, rawText: '東京都渋谷区' },
          prefecture: { value: '東京都', source: 'email', confidence: 0.9, rawText: '東京都' },
          municipality: { value: '渋谷区', source: 'email', confidence: 0.9, rawText: '渋谷区' },
          nearestStation: { value: null, source: 'missing', confidence: 0, rawText: null },
          stationWalkingMinutes: { value: null, source: 'missing', confidence: 0, rawText: null },
          listPrice: { value: 50000000, source: 'email', confidence: 0.95, rawText: '5000万円' },
          landArea: { value: 250, source: 'email', confidence: 0.9, rawText: '250㎡' },
          buildingArea: { value: 150, source: 'email', confidence: 0.9, rawText: '150㎡' },
          yearBuilt: { value: 2015, source: 'email', confidence: 0.85, rawText: '2015年' },
          structure: { value: '鉄筋コンクリート', source: 'email', confidence: 0.9, rawText: 'RC造' },
          floors: { value: 5, source: 'email', confidence: 0.9, rawText: '5階建て' },
          units: { value: 20, source: 'email', confidence: 0.9, rawText: '20戸' },
          roomLayout: { value: null, source: 'missing', confidence: 0, rawText: null },
          currentRent: { value: 1500000, source: 'email', confidence: 0.9, rawText: '150万/年' },
          assumedFullRent: { value: null, source: 'missing', confidence: 0, rawText: null },
          annualRent: { value: null, source: 'missing', confidence: 0, rawText: null },
          occupancyRate: { value: 0.95, source: 'email', confidence: 0.8, rawText: '95%' },
          vacancyRate: { value: null, source: 'missing', confidence: 0, rawText: null },
          managementFee: { value: null, source: 'missing', confidence: 0, rawText: null },
          repairFee: { value: null, source: 'missing', confidence: 0, rawText: null },
          propertyTax: { value: null, source: 'missing', confidence: 0, rawText: null },
          otherExpenses: { value: null, source: 'missing', confidence: 0, rawText: null },
          zoneType: { value: null, source: 'missing', confidence: 0, rawText: null },
          buildingCoverageRatio: { value: null, source: 'missing', confidence: 0, rawText: null },
          floorAreaRatio: { value: null, source: 'missing', confidence: 0, rawText: null },
          roadFacade: { value: null, source: 'missing', confidence: 0, rawText: null },
          parking: { value: null, source: 'missing', confidence: 0, rawText: null },
          repairHistory: { value: null, source: 'missing', confidence: 0, rawText: null },
          renovationHistory: { value: null, source: 'missing', confidence: 0, rawText: null },
        },
        extractionMetadata: {
          extractedAt: new Date(),
          model: 'gpt-3.5-turbo',
          promptTokens: 1000,
          completionTokens: 500,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(property.userId).toBe('user-123')
      expect(property.propertyType).toBe('apartment')
      expect(property.price).toBe(50000000)
      expect(property.extractedFields.listPrice.value).toBe(50000000)
    })
  })

  describe('Valuation model structure', () => {
    it('should have correct IValuation structure', () => {
      const valuation: Omit<IValuation, '_id'> = {
        propertyId: 'prop-123',
        userId: 'user-123',
        incomeApproach: {
          noi: 10000000,
          capitalizationRate: 0.08,
          value: 125000000,
        },
        comparableApproach: {
          comparableCount: 3,
          adjustedAveragePrice: 120000000,
          value: 120000000,
        },
        costApproach: {
          landValue: 100000000,
          buildingReplacementCost: 30000000,
          depreciation: 20,
          value: 124000000,
        },
        aggregatedValue: 123000000,
        recommendedOfferPrice: 110700000,
        maximumOfferPrice: 128150000,
        investmentDecision: 'buy',
        assumptions: {
          managementFeeRate: 0.1,
          repairFeeRate: 0.1,
        },
        dataSources: ['email', 'REINS'],
        calculationVersion: '1.0.0',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      expect(valuation.propertyId).toBe('prop-123')
      expect(valuation.aggregatedValue).toBe(123000000)
      expect(valuation.investmentDecision).toBe('buy')
    })
  })

  describe('User data isolation', () => {
    it('should track userId for user isolation', () => {
      const property1: Omit<IProperty, '_id'> = {
        userId: 'user-1',
        emailMessageId: 'msg-1',
        threadId: 'thread-1',
        propertyType: 'apartment',
        address: 'Address 1',
        price: 50000000,
        extractedFields: {} as any,
        extractionMetadata: {
          extractedAt: new Date(),
          model: 'gpt-3.5-turbo',
          promptTokens: 0,
          completionTokens: 0,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const property2: Omit<IProperty, '_id'> = {
        ...property1,
        userId: 'user-2',
        emailMessageId: 'msg-2',
      }

      expect(property1.userId).not.toBe(property2.userId)
    })
  })
})
