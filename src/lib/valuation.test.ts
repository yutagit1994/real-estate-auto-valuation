import { describe, it, expect } from 'vitest'
import {
  calculateIncomeCapitalization,
  calculateComparableSales,
  calculateCostApproach,
  calculateAverageValuation,
  calculateRecommendedPrices,
} from './valuation'

describe('Valuation Calculations', () => {
  describe('calculateIncomeCapitalization', () => {
    it('should calculate income capitalization correctly', () => {
      const result = calculateIncomeCapitalization(1000000, 0.08)
      expect(result).toBe(12500000)
    })

    it('should return null for invalid inputs', () => {
      expect(calculateIncomeCapitalization(0, 0.08)).toBeNull()
      expect(calculateIncomeCapitalization(1000000, 0)).toBeNull()
      expect(calculateIncomeCapitalization(-1000000, 0.08)).toBeNull()
    })
  })

  describe('calculateComparableSales', () => {
    it('should calculate average comparable sales correctly', () => {
      const prices = [10000000, 11000000, 9500000]
      const adjustments = [0, 500000, -500000]
      const result = calculateComparableSales(prices, adjustments)
      expect(result).toBe(10166666.666666666)
    })

    it('should return null for empty prices', () => {
      const result = calculateComparableSales([], [])
      expect(result).toBeNull()
    })

    it('should return null if adjustment count does not match price count', () => {
      const result = calculateComparableSales([10000000], [0, 500000])
      expect(result).toBeNull()
    })
  })

  describe('calculateCostApproach', () => {
    it('should calculate cost approach correctly', () => {
      const result = calculateCostApproach(5000000, 10000000, 30)
      expect(result).toBe(12000000)
    })

    it('should return null for invalid depreciation', () => {
      expect(calculateCostApproach(5000000, 10000000, 150)).toBeNull()
      expect(calculateCostApproach(5000000, 10000000, -10)).toBeNull()
    })

    it('should return null for negative values', () => {
      expect(calculateCostApproach(-5000000, 10000000, 30)).toBeNull()
      expect(calculateCostApproach(5000000, -10000000, 30)).toBeNull()
    })
  })

  describe('calculateAverageValuation', () => {
    it('should calculate average of all three methods', () => {
      const result = calculateAverageValuation({
        incomeCapitalization: 12000000,
        comparableSales: 11000000,
        costApproach: 13000000,
        averageValuation: null,
      })
      expect(result).toBe(12000000)
    })

    it('should handle partial results', () => {
      const result = calculateAverageValuation({
        incomeCapitalization: 12000000,
        comparableSales: null,
        costApproach: 12000000,
        averageValuation: null,
      })
      expect(result).toBe(12000000)
    })

    it('should return null if no valid results', () => {
      const result = calculateAverageValuation({
        incomeCapitalization: null,
        comparableSales: null,
        costApproach: null,
        averageValuation: null,
      })
      expect(result).toBeNull()
    })
  })

  describe('calculateRecommendedPrices', () => {
    it('should calculate recommended and maximum prices', () => {
      const result = calculateRecommendedPrices(10000000)
      expect(result?.recommended).toBe(9000000)
      expect(result?.maximum).toBe(10500000)
    })

    it('should return null for null input', () => {
      expect(calculateRecommendedPrices(null)).toBeNull()
    })

    it('should return null for invalid valuation', () => {
      expect(calculateRecommendedPrices(0)).toBeNull()
      expect(calculateRecommendedPrices(-1000000)).toBeNull()
    })
  })
})
