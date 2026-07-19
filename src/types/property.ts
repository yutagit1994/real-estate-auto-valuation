export interface PropertyInformation {
  address: string
  area: number
  buildingAge: number
  numberOfRooms: number
  type: 'residential' | 'commercial' | 'industrial'
  yearBuilt: number
}

export interface ValuationResult {
  incomeCapitalization: number | null
  comparableSales: number | null
  costApproach: number | null
  averageValuation: number | null
}

export interface PropertyValuation {
  propertyId: string
  property: PropertyInformation
  valuation: ValuationResult
  recommendedPrice: number
  maximumPrice: number
  createdAt: Date
  updatedAt: Date
}
