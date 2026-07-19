import type {
  IncomeApproachResult,
  ComparableApproachResult,
  CostApproachResult,
  AggregatedValuationResult,
  OfferPriceResult,
  ValuationResult,
  ValuationParams,
  PropertyType,
  CalculationMetadata,
  CalculationStatus,
  InvestmentDecision,
  ComparableProperty,
  ComparablePropertyProvider,
} from '@/src/types/valuation-engine'

const CALCULATION_VERSION = '1.0.0'

function createMetadata(status: CalculationStatus, assumptions: Record<string, any> = {}): CalculationMetadata {
  return {
    status,
    steps: [],
    assumptions,
    dataSources: [],
    createdAt: new Date(),
    calculationVersion: CALCULATION_VERSION,
  }
}

export function calculateIncomeApproach(
  annualRent: number | null,
  assumedFullRent: number | null,
  occupancyRate: number | null,
  operatingExpenses: number | null,
  capitalizationRate: number | null,
  managementFeeRate: number,
  repairFeeRate: number,
  propertyTaxRate: number
): IncomeApproachResult {
  const metadata: CalculationMetadata = {
    status: 'insufficient_data',
    steps: [],
    assumptions: {
      managementFeeRate,
      repairFeeRate,
      propertyTaxRate,
    },
    dataSources: [],
    createdAt: new Date(),
    calculationVersion: CALCULATION_VERSION,
  }

  // 実効総収入の計算
  let effectiveGrossIncome: number | null = null

  if (annualRent !== null && annualRent > 0) {
    effectiveGrossIncome = annualRent
  } else if (assumedFullRent !== null && assumedFullRent > 0 && occupancyRate !== null && occupancyRate > 0) {
    effectiveGrossIncome = assumedFullRent * occupancyRate
  }

  if (effectiveGrossIncome === null || effectiveGrossIncome <= 0) {
    return {
      noi: null,
      capitalizationRate,
      value: null,
      metadata,
    }
  }

  // 運営費の計算
  let totalOperatingExpenses = operatingExpenses || 0

  if (operatingExpenses === null || operatingExpenses === 0) {
    totalOperatingExpenses = effectiveGrossIncome * (managementFeeRate + repairFeeRate + propertyTaxRate)
  }

  // NOI計算
  const noi = effectiveGrossIncome - totalOperatingExpenses

  // 還元利回りの確認
  if (capitalizationRate === null || capitalizationRate <= 0) {
    return {
      noi,
      capitalizationRate: null,
      value: null,
      metadata: {
        ...metadata,
        status: 'insufficient_data',
      },
    }
  }

  // 収益価格の計算
  const value = noi / capitalizationRate

  metadata.status = 'success'

  return {
    noi,
    capitalizationRate,
    value: Math.round(value),
    metadata,
  }
}

export function calculateComparableApproach(
  comparableProperties: ComparableProperty[],
  targetProperty: {
    landArea: number | null
    buildingArea: number | null
    yearBuilt: number | null
    structure: string | null
    stationDistance: number | null
  }
): ComparableApproachResult {
  const metadata: CalculationMetadata = {
    status: 'insufficient_data',
    steps: [],
    assumptions: {},
    dataSources: comparableProperties.map((p) => p.source),
    createdAt: new Date(),
    calculationVersion: CALCULATION_VERSION,
  }

  if (comparableProperties.length === 0) {
    return {
      comparableCount: 0,
      adjustedAveragePrice: null,
      value: null,
      metadata,
    }
  }

  // 類似度を考慮して調整価格を計算
  const adjustedPrices = comparableProperties.map((comparable) => {
    let adjustedPrice = comparable.transactionPrice
    let similarity = 1.0

    // 土地面積による調整
    if (targetProperty.landArea !== null && comparable.landArea > 0) {
      const areaRatio = targetProperty.landArea / comparable.landArea
      if (areaRatio < 0.8 || areaRatio > 1.2) {
        similarity *= 0.8
      }
    }

    // 建物面積による調整
    if (targetProperty.buildingArea !== null && comparable.buildingArea > 0) {
      const areaRatio = targetProperty.buildingArea / comparable.buildingArea
      if (areaRatio < 0.8 || areaRatio > 1.2) {
        similarity *= 0.85
      }
    }

    // 築年による調整
    if (targetProperty.yearBuilt !== null && comparable.yearBuilt > 0) {
      const ageDiff = Math.abs(targetProperty.yearBuilt - comparable.yearBuilt)
      if (ageDiff > 20) {
        similarity *= 0.9
      }
    }

    return adjustedPrice * similarity
  })

  const averageAdjustedPrice = adjustedPrices.reduce((sum, price) => sum + price, 0) / adjustedPrices.length

  metadata.status = 'success'

  return {
    comparableCount: comparableProperties.length,
    adjustedAveragePrice: Math.round(averageAdjustedPrice),
    value: Math.round(averageAdjustedPrice),
    metadata,
  }
}

export function calculateCostApproach(
  landArea: number | null,
  landPrice: number | null,
  buildingArea: number | null,
  buildingUnitPrice: number | null,
  yearBuilt: number | null,
  structure: string | null
): CostApproachResult {
  const metadata: CalculationMetadata = {
    status: 'insufficient_data',
    steps: [],
    assumptions: {
      structure: structure || 'unknown',
    },
    dataSources: [],
    createdAt: new Date(),
    calculationVersion: CALCULATION_VERSION,
  }

  // 土地価格の計算
  if (landArea === null || landArea <= 0 || landPrice === null || landPrice <= 0) {
    return {
      landValue: null,
      buildingReplacementCost: null,
      depreciation: null,
      value: null,
      metadata,
    }
  }

  const landValue = landArea * landPrice

  // 建物再調達原価の計算
  if (buildingArea === null || buildingArea <= 0 || buildingUnitPrice === null || buildingUnitPrice <= 0) {
    return {
      landValue: Math.round(landValue),
      buildingReplacementCost: null,
      depreciation: null,
      value: null,
      metadata,
    }
  }

  const buildingReplacementCost = buildingArea * buildingUnitPrice

  // 減価修正の計算
  let depreciation = 0

  if (yearBuilt !== null && yearBuilt > 0) {
    const currentYear = new Date().getFullYear()
    const age = currentYear - yearBuilt

    // 構造別の耐用年数
    let usefulLife = 47 // デフォルト

    if (structure === '木造') {
      usefulLife = 22
    } else if (structure === '軽量鉄骨') {
      usefulLife = 30
    } else if (structure === '鉄骨' || structure === '鉄筋コンクリート') {
      usefulLife = 47
    }

    depreciation = Math.min(100, (age / usefulLife) * 100)
  }

  const depreciatedBuildingValue = buildingReplacementCost * (1 - depreciation / 100)
  const value = landValue + depreciatedBuildingValue

  metadata.status = 'success'

  return {
    landValue: Math.round(landValue),
    buildingReplacementCost: Math.round(buildingReplacementCost),
    depreciation: Math.round(depreciation * 100) / 100,
    value: Math.round(value),
    metadata,
  }
}

function getWeightsByPropertyType(
  propertyType: PropertyType
): { incomeApproach: number; comparableApproach: number; costApproach: number } {
  switch (propertyType) {
    case 'apartment':
      return { incomeApproach: 0.6, comparableApproach: 0.3, costApproach: 0.1 }
    case 'land':
      return { incomeApproach: 0.1, comparableApproach: 0.6, costApproach: 0.3 }
    case 'residential':
      return { incomeApproach: 0.15, comparableApproach: 0.5, costApproach: 0.35 }
    default:
      return { incomeApproach: 0.33, comparableApproach: 0.33, costApproach: 0.34 }
  }
}

export function aggregateValuations(
  incomeApproach: IncomeApproachResult,
  comparableApproach: ComparableApproachResult,
  costApproach: CostApproachResult,
  propertyType: PropertyType
): AggregatedValuationResult {
  const baseWeights = getWeightsByPropertyType(propertyType)

  // 利用可能な方式を決定
  const validResults = [
    { value: incomeApproach.value, weight: baseWeights.incomeApproach },
    { value: comparableApproach.value, weight: baseWeights.comparableApproach },
    { value: costApproach.value, weight: baseWeights.costApproach },
  ].filter((r) => r.value !== null)

  if (validResults.length === 0) {
    return {
      incomeApproach,
      comparableApproach,
      costApproach,
      aggregatedValue: null,
      weights: baseWeights,
      metadata: createMetadata('insufficient_data'),
    }
  }

  // 重みを再正規化
  const totalWeight = validResults.reduce((sum, r) => sum + r.weight, 0)
  const normalizedResults = validResults.map((r) => ({
    value: r.value,
    weight: r.weight / totalWeight,
  }))

  // 加重平均を計算
  const aggregatedValue = Math.round(
    normalizedResults.reduce((sum, r) => sum + (r.value as number) * r.weight, 0)
  )

  // 実際の重みを計算
  const actualWeights: { incomeApproach: number; comparableApproach: number; costApproach: number } = {
    incomeApproach: incomeApproach.value !== null ? baseWeights.incomeApproach / totalWeight : 0,
    comparableApproach: comparableApproach.value !== null ? baseWeights.comparableApproach / totalWeight : 0,
    costApproach: costApproach.value !== null ? baseWeights.costApproach / totalWeight : 0,
  }

  return {
    incomeApproach,
    comparableApproach,
    costApproach,
    aggregatedValue,
    weights: actualWeights,
    metadata: createMetadata('success', { baseWeights, propertyType }),
  }
}

export function calculateOfferPrices(
  aggregatedValue: number | null,
  noi: number | null,
  desiredDiscountRate: number,
  targetCapRate: number,
  acquisitionCostRate: number,
  renovationBudget: number | null,
  additionalCost: number | null,
  minimumCashFlow: number
): OfferPriceResult {
  const metadata: CalculationMetadata = {
    status: 'insufficient_data',
    steps: [],
    assumptions: {
      desiredDiscountRate,
      targetCapRate,
      acquisitionCostRate,
      minimumCashFlow,
    },
    dataSources: [],
    createdAt: new Date(),
    calculationVersion: CALCULATION_VERSION,
  }

  // 推奨買付価格
  let recommendedOfferPrice: number | null = null

  if (aggregatedValue !== null && aggregatedValue > 0) {
    recommendedOfferPrice = Math.round(aggregatedValue * (1 - desiredDiscountRate))
  }

  // 買付上限価格
  let maximumOfferPrice: number | null = null

  if (noi !== null && noi > 0 && targetCapRate > 0) {
    const basePrice = Math.round(noi / targetCapRate)
    const acquisitionCost = Math.round(basePrice * acquisitionCostRate)
    const totalInvestment = basePrice + acquisitionCost + (renovationBudget || 0) + (additionalCost || 0)
    const requiredNOI = minimumCashFlow + (totalInvestment * targetCapRate) / 100

    if (noi >= requiredNOI) {
      maximumOfferPrice = basePrice
    }
  }

  if ((recommendedOfferPrice !== null && aggregatedValue !== null) || (maximumOfferPrice !== null && noi !== null)) {
    metadata.status = 'success'
  }

  return {
    recommendedOfferPrice,
    maximumOfferPrice,
    metadata,
  }
}

export function determineInvestmentDecision(
  aggregatedValue: number | null,
  recommendedOfferPrice: number | null,
  maximumOfferPrice: number | null,
  askingPrice: number | null
): InvestmentDecision {
  if (
    aggregatedValue === null ||
    recommendedOfferPrice === null ||
    maximumOfferPrice === null ||
    askingPrice === null
  ) {
    return 'insufficient_data'
  }

  if (askingPrice <= recommendedOfferPrice) {
    return 'buy'
  }

  if (askingPrice > recommendedOfferPrice && askingPrice <= maximumOfferPrice) {
    return 'negotiate'
  }

  if (askingPrice > maximumOfferPrice) {
    return 'pass'
  }

  return 'insufficient_data'
}

export async function performValuation(
  params: ValuationParams,
  comparableProvider?: ComparablePropertyProvider
): Promise<ValuationResult> {
  const createdAt = new Date()

  // 収益還元法
  const incomeApproach = calculateIncomeApproach(
    params.annualRent,
    params.assumedFullRent,
    params.occupancyRate,
    params.operatingExpenses,
    params.capitalizationRate,
    params.managementFeeRate,
    params.repairFeeRate,
    params.propertyTaxRate
  )

  // 取引事例比較法
  let comparableApproach: ComparableApproachResult

  if (comparableProvider) {
    const comparables = await comparableProvider.getComparableProperties(
      'placeholder',
      params.propertyType,
      1000
    )
    comparableApproach = calculateComparableApproach(comparables, {
      landArea: params.landArea,
      buildingArea: params.buildingArea,
      yearBuilt: params.yearBuilt,
      structure: params.structure,
      stationDistance: null,
    })
  } else {
    comparableApproach = {
      comparableCount: 0,
      adjustedAveragePrice: null,
      value: null,
      metadata: createMetadata('insufficient_data'),
    }
  }

  // 原価法
  const costApproach = calculateCostApproach(
    params.landArea,
    params.landPrice,
    params.buildingArea,
    params.buildingUnitPrice,
    params.yearBuilt,
    params.structure
  )

  // 総合査定
  const valuationApproaches = aggregateValuations(incomeApproach, comparableApproach, costApproach, params.propertyType)

  // 買付価格
  const offerPrices = calculateOfferPrices(
    valuationApproaches.aggregatedValue,
    incomeApproach.noi,
    params.desiredDiscountRate,
    params.targetCapRate,
    params.acquisitionCostRate,
    params.renovationBudget,
    params.additionalCost,
    params.minimumCashFlow
  )

  // 投資判断
  const investmentDecision = determineInvestmentDecision(
    valuationApproaches.aggregatedValue,
    offerPrices.recommendedOfferPrice,
    offerPrices.maximumOfferPrice,
    params.askingPrice
  )

  return {
    valuationApproaches,
    offerPrices,
    investmentDecision,
    calculationVersion: CALCULATION_VERSION,
    createdAt,
  }
}
