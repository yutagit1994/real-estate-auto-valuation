import type { PropertyInformation, ValuationResult } from '@/src/types/property'

export function calculateIncomeCapitalization(
  annualIncome: number,
  capitalizationRate: number
): number | null {
  if (annualIncome <= 0 || capitalizationRate <= 0) {
    return null
  }
  return annualIncome / capitalizationRate
}

export function calculateComparableSales(
  comparablePrices: number[],
  adjustments: number[]
): number | null {
  if (comparablePrices.length === 0) {
    return null
  }

  if (comparablePrices.length !== adjustments.length) {
    return null
  }

  const adjustedPrices = comparablePrices.map((price, index) => price + adjustments[index])
  const average = adjustedPrices.reduce((sum, price) => sum + price, 0) / adjustedPrices.length
  return average
}

export function calculateCostApproach(
  landValue: number,
  buildingReplacementCost: number,
  depreciation: number
): number | null {
  if (landValue < 0 || buildingReplacementCost < 0 || depreciation < 0) {
    return null
  }

  if (depreciation > 100) {
    return null
  }

  const depreciatedBuildingValue = buildingReplacementCost * (1 - depreciation / 100)
  return landValue + depreciatedBuildingValue
}

export function calculateAverageValuation(results: ValuationResult): number | null {
  const validResults = [
    results.incomeCapitalization,
    results.comparableSales,
    results.costApproach,
  ].filter((v) => v !== null) as number[]

  if (validResults.length === 0) {
    return null
  }

  return validResults.reduce((sum, val) => sum + val, 0) / validResults.length
}

export function calculateRecommendedPrices(
  averageValuation: number | null
): { recommended: number; maximum: number } | null {
  if (averageValuation === null || averageValuation <= 0) {
    return null
  }

  return {
    recommended: Math.round(averageValuation * 0.9),
    maximum: Math.round(averageValuation * 1.05),
  }
}
