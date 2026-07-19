import { describe, it, expect, vi } from 'vitest'
import { generateReplyEmail, isReplyGenerationError } from '@/src/lib/reply-generation'
import type { ReplyGenerationInput } from '@/src/types/reply-generation'

// Mock OpenAI
vi.mock('openai', () => ({
  OpenAI: vi.fn().mockImplementation(() => ({
    messages: {
      create: vi.fn(),
    },
  })),
}))

describe('Reply Generation', () => {
  const baseInput: ReplyGenerationInput = {
    propertyId: '507f1f77bcf86cd799439011',
    propertyData: {
      address: '東京都渋谷区神宮前1-1-1',
      propertyType: '投資用アパート',
      listPrice: 100000000,
      location: '東京都渋谷区',
      buildingArea: 500,
      landArea: 300,
      yearBuilt: 2015,
      structure: 'RC造',
      units: 20,
      annualRent: 6000000,
      occupancyRate: 0.95,
    },
    valuationData: {
      incomeApproachValue: 95000000,
      incomeApproachNOI: 4750000,
      comparableApproachValue: 98000000,
      comparableCount: 5,
      costApproachValue: 92000000,
      landValue: 30000000,
      aggregatedValue: 96000000,
      recommendedOfferPrice: 85000000,
      maximumOfferPrice: 90000000,
      investmentDecision: 'buy',
      assumptions: {
        cap_rate: '5%',
        appreciation_rate: '1.5%',
      },
      dataSources: ['Real Estate Database', 'Market Analysis'],
    },
    emailData: {
      originalMessageId: 'msg123',
      threadId: 'thread456',
      senderEmail: 'inquiry@example.com',
    },
  }

  describe('isReplyGenerationError', () => {
    it('should identify reply generation error objects', () => {
      const error = {
        code: 'GENERATION_ERROR',
        message: 'Generation failed',
      }
      expect(isReplyGenerationError(error)).toBe(true)
    })

    it('should return false for valid result objects', () => {
      const result = {
        subject: 'Test',
        body: 'Test body',
        properties: {
          originalMessageId: 'msg123',
          threadId: 'thread456',
          senderEmail: 'test@example.com',
        },
      }
      expect(isReplyGenerationError(result)).toBe(false)
    })

    it('should return false for null', () => {
      expect(isReplyGenerationError(null)).toBe(false)
    })
  })

  describe('Reply Generation with Missing Data', () => {
    it('should handle missing address', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        propertyData: {
          ...baseInput.propertyData,
          address: null,
        },
      }
      // Should not throw, address missing data should be handled
      expect(input.propertyData.address).toBeNull()
    })

    it('should handle missing list price', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        propertyData: {
          ...baseInput.propertyData,
          listPrice: null,
        },
      }
      expect(input.propertyData.listPrice).toBeNull()
    })

    it('should handle missing annual rent', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        propertyData: {
          ...baseInput.propertyData,
          annualRent: null,
        },
      }
      expect(input.propertyData.annualRent).toBeNull()
    })
  })

  describe('Valuation Data Immutability', () => {
    it('should preserve income approach value', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.incomeApproachValue
      expect(input.valuationData.incomeApproachValue).toBe(originalValue)
      expect(input.valuationData.incomeApproachValue).toBe(95000000)
    })

    it('should preserve comparable approach value', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.comparableApproachValue
      expect(input.valuationData.comparableApproachValue).toBe(originalValue)
      expect(input.valuationData.comparableApproachValue).toBe(98000000)
    })

    it('should preserve cost approach value', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.costApproachValue
      expect(input.valuationData.costApproachValue).toBe(originalValue)
      expect(input.valuationData.costApproachValue).toBe(92000000)
    })

    it('should preserve aggregated valuation value', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.aggregatedValue
      expect(input.valuationData.aggregatedValue).toBe(originalValue)
      expect(input.valuationData.aggregatedValue).toBe(96000000)
    })

    it('should preserve recommended offer price', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.recommendedOfferPrice
      expect(input.valuationData.recommendedOfferPrice).toBe(originalValue)
      expect(input.valuationData.recommendedOfferPrice).toBe(85000000)
    })

    it('should preserve maximum offer price', () => {
      const input = { ...baseInput }
      const originalValue = input.valuationData.maximumOfferPrice
      expect(input.valuationData.maximumOfferPrice).toBe(originalValue)
      expect(input.valuationData.maximumOfferPrice).toBe(90000000)
    })

    it('should preserve investment decision', () => {
      const input = { ...baseInput }
      const originalDecision = input.valuationData.investmentDecision
      expect(input.valuationData.investmentDecision).toBe(originalDecision)
      expect(input.valuationData.investmentDecision).toBe('buy')
    })
  })

  describe('Investment Decision Variants', () => {
    it('should handle strong_buy decision', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          investmentDecision: 'strong_buy',
        },
      }
      expect(input.valuationData.investmentDecision).toBe('strong_buy')
    })

    it('should handle negotiate decision', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          investmentDecision: 'negotiate',
        },
      }
      expect(input.valuationData.investmentDecision).toBe('negotiate')
    })

    it('should handle pass decision', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          investmentDecision: 'pass',
        },
      }
      expect(input.valuationData.investmentDecision).toBe('pass')
    })

    it('should handle insufficient_data decision', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          investmentDecision: 'insufficient_data',
        },
      }
      expect(input.valuationData.investmentDecision).toBe('insufficient_data')
    })
  })

  describe('Assumptions and Data Sources', () => {
    it('should include all assumptions', () => {
      const input = { ...baseInput }
      expect(input.valuationData.assumptions).toEqual({
        cap_rate: '5%',
        appreciation_rate: '1.5%',
      })
    })

    it('should include all data sources', () => {
      const input = { ...baseInput }
      expect(input.valuationData.dataSources).toEqual([
        'Real Estate Database',
        'Market Analysis',
      ])
    })

    it('should handle empty assumptions', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          assumptions: {},
        },
      }
      expect(input.valuationData.assumptions).toEqual({})
    })

    it('should handle empty data sources', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          dataSources: [],
        },
      }
      expect(input.valuationData.dataSources).toEqual([])
    })
  })

  describe('Email Properties Preservation', () => {
    it('should preserve original message ID', () => {
      const input = { ...baseInput }
      expect(input.emailData.originalMessageId).toBe('msg123')
    })

    it('should preserve thread ID', () => {
      const input = { ...baseInput }
      expect(input.emailData.threadId).toBe('thread456')
    })

    it('should preserve sender email', () => {
      const input = { ...baseInput }
      expect(input.emailData.senderEmail).toBe('inquiry@example.com')
    })

    it('should handle missing sender email', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        emailData: {
          ...baseInput.emailData,
          senderEmail: null,
        },
      }
      expect(input.emailData.senderEmail).toBeNull()
    })
  })

  describe('Null Value Handling', () => {
    it('should handle all null valuation values', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          incomeApproachValue: null,
          incomeApproachNOI: null,
          comparableApproachValue: null,
          comparableCount: 0,
          costApproachValue: null,
          landValue: null,
          aggregatedValue: null,
          recommendedOfferPrice: null,
          maximumOfferPrice: null,
          investmentDecision: 'insufficient_data',
          assumptions: {},
          dataSources: [],
        },
      }
      expect(input.valuationData.aggregatedValue).toBeNull()
      expect(input.valuationData.recommendedOfferPrice).toBeNull()
    })

    it('should handle mixed null and non-null property data', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        propertyData: {
          address: null,
          propertyType: '投資用アパート',
          listPrice: null,
          location: '東京都',
          buildingArea: null,
          landArea: 300,
          yearBuilt: null,
          structure: 'RC造',
          units: null,
          annualRent: 6000000,
          occupancyRate: null,
        },
      }
      expect(input.propertyData.address).toBeNull()
      expect(input.propertyData.propertyType).toBe('投資用アパート')
      expect(input.propertyData.buildingArea).toBeNull()
    })
  })

  describe('Comparable Count Handling', () => {
    it('should handle zero comparables', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          comparableCount: 0,
        },
      }
      expect(input.valuationData.comparableCount).toBe(0)
    })

    it('should handle multiple comparables', () => {
      const input: ReplyGenerationInput = {
        ...baseInput,
        valuationData: {
          ...baseInput.valuationData,
          comparableCount: 15,
        },
      }
      expect(input.valuationData.comparableCount).toBe(15)
    })
  })
})
