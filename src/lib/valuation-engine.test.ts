import { describe, it, expect } from 'vitest'
import {
  calculateIncomeApproach,
  calculateComparableApproach,
  calculateCostApproach,
  aggregateValuations,
  calculateOfferPrices,
  determineInvestmentDecision,
} from './valuation-engine'
import type { ComparableProperty } from '@/src/types/valuation-engine'

describe('Real Estate Valuation Engine', () => {
  describe('Income Approach', () => {
    it('should calculate income approach with actual rent', () => {
      const result = calculateIncomeApproach(
        12000000, // annualRent
        null,
        null,
        2000000, // operatingExpenses
        0.08, // capitalizationRate
        0.1,
        0.1,
        0.1
      )

      expect(result.noi).toBe(10000000)
      expect(result.value).toBe(125000000)
      expect(result.metadata.status).toBe('success')
    })

    it('should calculate NOI correctly', () => {
      const result = calculateIncomeApproach(
        10000000,
        null,
        null,
        1000000,
        0.06,
        0.1,
        0.1,
        0.1
      )

      expect(result.noi).toBe(9000000)
    })

    it('should return insufficient_data with 0 capitalization rate', () => {
      const result = calculateIncomeApproach(
        10000000,
        null,
        null,
        1000000,
        0, // capitalizationRate = 0
        0.1,
        0.1,
        0.1
      )

      expect(result.value).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })

    it('should calculate using assumed full rent and occupancy rate', () => {
      const result = calculateIncomeApproach(
        null, // no actual rent
        12000000, // assumedFullRent
        0.9, // occupancyRate
        null,
        0.08,
        0.1,
        0.1,
        0.1
      )

      const expectedGrossIncome = 12000000 * 0.9
      const expectedNOI = expectedGrossIncome * (1 - 0.3)
      expect(result.noi).toBeCloseTo(expectedNOI, 0)
    })

    it('should handle missing rent data', () => {
      const result = calculateIncomeApproach(
        null,
        null,
        null,
        1000000,
        0.08,
        0.1,
        0.1,
        0.1
      )

      expect(result.value).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })
  })

  describe('Comparable Approach', () => {
    it('should calculate with comparable properties', () => {
      const comparables: ComparableProperty[] = [
        {
          address: '東京都渋谷区',
          transactionPrice: 100000000,
          transactionDate: new Date('2023-01-01'),
          landArea: 250,
          buildingArea: 150,
          yearBuilt: 2015,
          structure: '鉄筋コンクリート',
          propertyType: 'residential',
          stationDistance: 500,
          source: 'REINS',
        },
        {
          address: '東京都渋谷区',
          transactionPrice: 105000000,
          transactionDate: new Date('2023-06-01'),
          landArea: 260,
          buildingArea: 155,
          yearBuilt: 2016,
          structure: '鉄筋コンクリート',
          propertyType: 'residential',
          stationDistance: 600,
          source: 'REINS',
        },
      ]

      const result = calculateComparableApproach(comparables, {
        landArea: 250,
        buildingArea: 150,
        yearBuilt: 2015,
        structure: '鉄筋コンクリート',
        stationDistance: 500,
      })

      expect(result.comparableCount).toBe(2)
      expect(result.value).not.toBeNull()
      expect(result.metadata.status).toBe('success')
    })

    it('should return insufficient_data with no comparables', () => {
      const result = calculateComparableApproach([], {
        landArea: 250,
        buildingArea: 150,
        yearBuilt: 2015,
        structure: '鉄筋コンクリート',
        stationDistance: 500,
      })

      expect(result.value).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })

    it('should apply similarity adjustments', () => {
      const comparables: ComparableProperty[] = [
        {
          address: '東京都渋谷区',
          transactionPrice: 100000000,
          transactionDate: new Date('2023-01-01'),
          landArea: 250,
          buildingArea: 150,
          yearBuilt: 2015,
          structure: '鉄筋コンクリート',
          propertyType: 'residential',
          stationDistance: 500,
          source: 'REINS',
        },
      ]

      const result = calculateComparableApproach(comparables, {
        landArea: 500, // Different area ratio
        buildingArea: 150,
        yearBuilt: 2015,
        structure: '鉄筋コンクリート',
        stationDistance: 500,
      })

      expect(result.value).toBeLessThan(100000000)
    })
  })

  describe('Cost Approach', () => {
    it('should calculate cost approach with all data', () => {
      const result = calculateCostApproach(
        250, // landArea
        400000, // landPrice per sqm
        150, // buildingArea
        300000, // buildingUnitPrice per sqm
        2015, // yearBuilt
        '鉄筋コンクリート'
      )

      const expectedLandValue = 250 * 400000
      const expectedBuildingCost = 150 * 300000
      expect(result.landValue).toBe(expectedLandValue)
      expect(result.buildingReplacementCost).toBe(expectedBuildingCost)
      expect(result.value).not.toBeNull()
      expect(result.metadata.status).toBe('success')
    })

    it('should apply depreciation based on age and structure', () => {
      const currentYear = new Date().getFullYear()

      const result = calculateCostApproach(
        250,
        400000,
        150,
        300000,
        currentYear - 30, // 30 years old
        '鉄筋コンクリート' // Useful life: 47 years
      )

      expect(result.depreciation).toBeGreaterThan(0)
      expect(result.depreciation).toBeLessThan(100)
    })

    it('should handle wooden structure depreciation', () => {
      const currentYear = new Date().getFullYear()

      const result = calculateCostApproach(
        250,
        400000,
        150,
        300000,
        currentYear - 20, // 20 years old
        '木造' // Useful life: 22 years
      )

      expect(result.depreciation).toBeGreaterThan(0)
    })

    it('should return insufficient_data with missing land data', () => {
      const result = calculateCostApproach(
        null, // Missing land area
        400000,
        150,
        300000,
        2015,
        '鉄筋コンクリート'
      )

      expect(result.value).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })

    it('should return partial result with missing building data', () => {
      const result = calculateCostApproach(
        250,
        400000,
        null, // Missing building area
        300000,
        2015,
        '鉄筋コンクリート'
      )

      expect(result.landValue).not.toBeNull()
      expect(result.buildingReplacementCost).toBeNull()
      expect(result.value).toBeNull()
    })
  })

  describe('Aggregated Valuation', () => {
    it('should aggregate all three approaches', () => {
      const income = calculateIncomeApproach(12000000, null, null, 2000000, 0.08, 0.1, 0.1, 0.1)
      const comparable = calculateComparableApproach(
        [
          {
            address: '東京',
            transactionPrice: 125000000,
            transactionDate: new Date(),
            landArea: 250,
            buildingArea: 150,
            yearBuilt: 2015,
            structure: '鉄筋コンクリート',
            propertyType: 'apartment',
            stationDistance: 500,
            source: 'REINS',
          },
        ],
        { landArea: 250, buildingArea: 150, yearBuilt: 2015, structure: '鉄筋コンクリート', stationDistance: 500 }
      )
      const cost = calculateCostApproach(250, 400000, 150, 300000, 2015, '鉄筋コンクリート')

      const result = aggregateValuations(income, comparable, cost, 'apartment')

      expect(result.aggregatedValue).not.toBeNull()
      expect(result.weights.incomeApproach).toBeGreaterThan(0)
      expect(result.metadata.status).toBe('success')
    })

    it('should re-normalize weights when one approach is insufficient', () => {
      const income = calculateIncomeApproach(12000000, null, null, 2000000, 0.08, 0.1, 0.1, 0.1)
      const comparable = calculateComparableApproach([], { landArea: null, buildingArea: null, yearBuilt: null, structure: null, stationDistance: null })
      const cost = calculateCostApproach(250, 400000, 150, 300000, 2015, '鉄筋コンクリート')

      const result = aggregateValuations(income, comparable, cost, 'apartment')

      expect(result.aggregatedValue).not.toBeNull()
      expect(result.weights.comparableApproach).toBe(0)
      expect(result.weights.incomeApproach + result.weights.costApproach).toBeCloseTo(1, 5)
    })

    it('should return null when all approaches are insufficient', () => {
      const income = calculateIncomeApproach(null, null, null, null, 0, 0.1, 0.1, 0.1)
      const comparable = calculateComparableApproach([], { landArea: null, buildingArea: null, yearBuilt: null, structure: null, stationDistance: null })
      const cost = calculateCostApproach(null, null, null, null, null, null)

      const result = aggregateValuations(income, comparable, cost, 'apartment')

      expect(result.aggregatedValue).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })
  })

  describe('Offer Prices', () => {
    it('should calculate recommended offer price', () => {
      const result = calculateOfferPrices(
        125000000, // aggregatedValue
        10000000, // noi
        0.1, // desiredDiscountRate
        0.08, // targetCapRate
        0.05, // acquisitionCostRate
        null,
        null,
        500000 // minimumCashFlow
      )

      expect(result.recommendedOfferPrice).toBe(Math.round(125000000 * 0.9))
    })

    it('should calculate maximum offer price', () => {
      const result = calculateOfferPrices(
        125000000,
        10000000,
        0.1,
        0.08,
        0.05,
        1000000,
        500000,
        500000
      )

      expect(result.maximumOfferPrice).not.toBeNull()
    })

    it('should return insufficient_data when aggregated value is null', () => {
      const result = calculateOfferPrices(
        null, // aggregatedValue
        null, // noi
        0.1,
        0.08,
        0.05,
        null,
        null,
        500000
      )

      expect(result.recommendedOfferPrice).toBeNull()
      expect(result.metadata.status).toBe('insufficient_data')
    })
  })

  describe('Investment Decision', () => {
    it('should return buy when price <= recommended', () => {
      const decision = determineInvestmentDecision(
        125000000,
        112500000, // recommendedOfferPrice
        131250000, // maximumOfferPrice
        110000000 // askingPrice
      )

      expect(decision).toBe('buy')
    })

    it('should return negotiate when price between recommended and maximum', () => {
      const decision = determineInvestmentDecision(
        125000000,
        112500000,
        131250000,
        125000000
      )

      expect(decision).toBe('negotiate')
    })

    it('should return pass when price > maximum', () => {
      const decision = determineInvestmentDecision(
        125000000,
        112500000,
        131250000,
        135000000
      )

      expect(decision).toBe('pass')
    })

    it('should return insufficient_data when missing data', () => {
      const decision = determineInvestmentDecision(
        null,
        112500000,
        131250000,
        125000000
      )

      expect(decision).toBe('insufficient_data')
    })
  })
})
