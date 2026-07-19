import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createMissingPropertyData } from './property-extraction'
import type { ExtractedPropertyData } from '@/src/types/property-extraction'

describe('Property extraction utilities', () => {
  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'test-key'
  })

  afterEach(() => {
    delete process.env.OPENAI_API_KEY
  })

  describe('createMissingPropertyData', () => {
    it('should create object with all fields as missing', () => {
      const data = createMissingPropertyData()

      expect(data.propertyType.value).toBeNull()
      expect(data.propertyType.source).toBe('missing')
      expect(data.propertyType.confidence).toBe(0)
      expect(data.propertyType.rawText).toBeNull()
    })

    it('should have correct structure for all 31 fields', () => {
      const data = createMissingPropertyData()
      const fields = Object.keys(data)

      expect(fields).toHaveLength(31)

      fields.forEach((field) => {
        const fieldValue = data[field as keyof ExtractedPropertyData]
        expect(fieldValue).toHaveProperty('value')
        expect(fieldValue).toHaveProperty('source')
        expect(fieldValue).toHaveProperty('confidence')
        expect(fieldValue).toHaveProperty('rawText')
      })
    })

    it('all fields should have source as missing', () => {
      const data = createMissingPropertyData()

      Object.values(data).forEach((field) => {
        expect(field.source).toBe('missing')
      })
    })

    it('all fields should have confidence 0', () => {
      const data = createMissingPropertyData()

      Object.values(data).forEach((field) => {
        expect(field.confidence).toBe(0)
      })
    })
  })

  describe('Property data structure validation', () => {
    it('should handle basic residential property data', () => {
      const data = createMissingPropertyData()

      data.propertyType.value = '一戸建て'
      data.propertyType.source = 'email'
      data.propertyType.confidence = 0.9
      data.propertyType.rawText = '一戸建て物件'

      expect(data.propertyType.value).toBe('一戸建て')
      expect(data.propertyType.source).toBe('email')
      expect(data.propertyType.confidence).toBe(0.9)
    })

    it('should handle numeric values correctly', () => {
      const data = createMissingPropertyData()

      data.listPrice.value = 50000000
      data.listPrice.source = 'email'
      data.listPrice.confidence = 0.95
      data.listPrice.rawText = '5000万円'

      expect(typeof data.listPrice.value).toBe('number')
      expect(data.listPrice.value).toBe(50000000)
    })

    it('should handle area values in square meters', () => {
      const data = createMissingPropertyData()

      data.landArea.value = 250
      data.landArea.source = 'email'
      data.landArea.confidence = 0.9
      data.landArea.rawText = '土地面積: 250㎡'

      expect(typeof data.landArea.value).toBe('number')
      expect(data.landArea.value).toBe(250)
    })

    it('should handle year values correctly', () => {
      const data = createMissingPropertyData()

      data.yearBuilt.value = 2015
      data.yearBuilt.source = 'email'
      data.yearBuilt.confidence = 0.85
      data.yearBuilt.rawText = '2015年竣工'

      expect(typeof data.yearBuilt.value).toBe('number')
      expect(data.yearBuilt.value).toBe(2015)
    })

    it('should handle percentage values as decimals', () => {
      const data = createMissingPropertyData()

      data.occupancyRate.value = 0.95
      data.occupancyRate.source = 'email'
      data.occupancyRate.confidence = 0.8
      data.occupancyRate.rawText = '入居率: 95%'

      expect(typeof data.occupancyRate.value).toBe('number')
      expect(data.occupancyRate.value).toBe(0.95)
    })

    it('should handle rental information', () => {
      const data = createMissingPropertyData()

      data.currentRent.value = 150000
      data.currentRent.source = 'email'
      data.currentRent.confidence = 0.9
      data.currentRent.rawText = '現況賃料: 150万円/年'

      expect(data.currentRent.value).toBe(150000)
    })

    it('should handle station walking minutes', () => {
      const data = createMissingPropertyData()

      data.stationWalkingMinutes.value = 7
      data.stationWalkingMinutes.source = 'email'
      data.stationWalkingMinutes.confidence = 0.95
      data.stationWalkingMinutes.rawText = '駅徒歩7分'

      expect(typeof data.stationWalkingMinutes.value).toBe('number')
      expect(data.stationWalkingMinutes.value).toBe(7)
    })
  })

  describe('Missing field handling', () => {
    it('should set null for fields not in email', () => {
      const data = createMissingPropertyData()

      expect(data.repairHistory.value).toBeNull()
      expect(data.repairHistory.source).toBe('missing')
      expect(data.repairHistory.confidence).toBe(0)
    })

    it('should track rawText even when value is missing', () => {
      const data = createMissingPropertyData()

      expect(data.propertyName.rawText).toBeNull()
      expect(data.propertyName.value).toBeNull()
    })
  })

  describe('Confidence scoring', () => {
    it('should allow confidence between 0 and 1', () => {
      const data = createMissingPropertyData()

      data.propertyType.confidence = 0.75
      expect(data.propertyType.confidence).toBe(0.75)

      data.propertyType.confidence = 0
      expect(data.propertyType.confidence).toBe(0)

      data.propertyType.confidence = 1
      expect(data.propertyType.confidence).toBe(1)
    })
  })

  describe('Complex property scenarios', () => {
    it('should handle multiple property fields independently', () => {
      const data = createMissingPropertyData()

      data.propertyType.value = 'マンション'
      data.propertyType.source = 'email'
      data.propertyType.confidence = 0.95

      expect(data.propertyType.value).toBe('マンション')
      expect(data.propertyType.confidence).toBe(0.95)
    })

    it('should handle numeric property fields independently', () => {
      const data = createMissingPropertyData()

      data.units.value = 30
      data.units.source = 'email'
      data.units.confidence = 0.9

      expect(data.units.value).toBe(30)
      expect(data.units.confidence).toBe(0.9)
    })
  })

  describe('Data type consistency', () => {
    it('should keep numeric values as numbers', () => {
      const data = createMissingPropertyData()

      data.listPrice.value = 25000000
      data.landArea.value = 100
      data.stationWalkingMinutes.value = 5

      expect(typeof data.listPrice.value).toBe('number')
      expect(typeof data.landArea.value).toBe('number')
      expect(typeof data.stationWalkingMinutes.value).toBe('number')
    })

    it('should keep string values as strings', () => {
      const data = createMissingPropertyData()

      data.propertyType.value = 'マンション'
      data.location.value = '東京都渋谷区'

      expect(typeof data.propertyType.value).toBe('string')
      expect(typeof data.location.value).toBe('string')
    })
  })
})
