export type CalculationStatus = 'success' | 'insufficient_data' | 'error'
export type InvestmentDecision = 'strong_buy' | 'buy' | 'negotiate' | 'pass' | 'insufficient_data'
export type PropertyType = 'apartment' | 'residential' | 'land' | 'other'

export interface CalculationInput {
  value: number | null
  unit: string
  source: string
}

export interface CalculationStep {
  description: string
  input: Record<string, CalculationInput>
  formula: string
  result: number | null
}

export interface CalculationMetadata {
  status: CalculationStatus
  steps: CalculationStep[]
  assumptions: Record<string, string | number | boolean>
  dataSources: string[]
  createdAt: Date
  calculationVersion: string
}

export interface IncomeApproachResult {
  noi: number | null
  capitalizationRate: number | null
  value: number | null
  metadata: CalculationMetadata
}

export interface ComparableApproachResult {
  comparableCount: number
  adjustedAveragePrice: number | null
  value: number | null
  metadata: CalculationMetadata
}

export interface CostApproachResult {
  landValue: number | null
  buildingReplacementCost: number | null
  depreciation: number | null
  value: number | null
  metadata: CalculationMetadata
}

export interface AggregatedValuationResult {
  incomeApproach: IncomeApproachResult
  comparableApproach: ComparableApproachResult
  costApproach: CostApproachResult
  aggregatedValue: number | null
  weights: {
    incomeApproach: number
    comparableApproach: number
    costApproach: number
  }
  metadata: CalculationMetadata
}

export interface OfferPriceResult {
  recommendedOfferPrice: number | null
  maximumOfferPrice: number | null
  metadata: CalculationMetadata
}

export interface ValuationResult {
  valuationApproaches: AggregatedValuationResult
  offerPrices: OfferPriceResult
  investmentDecision: InvestmentDecision
  calculationVersion: string
  createdAt: Date
}

export interface ValuationParams {
  propertyType: PropertyType
  annualRent: number | null
  assumedFullRent: number | null
  occupancyRate: number | null
  operatingExpenses: number | null
  managementFeeRate: number
  repairFeeRate: number
  propertyTaxRate: number
  capitalizationRate: number | null
  landArea: number | null
  buildingArea: number | null
  landPrice: number | null
  buildingUnitPrice: number | null
  yearBuilt: number | null
  structure: string | null
  askingPrice: number | null
  desiredDiscountRate: number
  targetCapRate: number
  acquisitionCostRate: number
  renovationBudget: number | null
  additionalCost: number | null
  minimumCashFlow: number
}

export interface ComparableProperty {
  address: string
  transactionPrice: number
  transactionDate: Date
  landArea: number
  buildingArea: number
  yearBuilt: number
  structure: string
  propertyType: PropertyType
  stationDistance: number
  source: string
}

export interface ComparablePropertyProvider {
  getComparableProperties(
    address: string,
    propertyType: PropertyType,
    radius?: number
  ): Promise<ComparableProperty[]>
}
