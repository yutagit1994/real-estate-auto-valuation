export type ExtractionSource = 'email' | 'missing'

export interface ExtractedField<T> {
  value: T | null
  source: ExtractionSource
  confidence: number
  rawText: string | null
}

export interface ExtractedPropertyData {
  propertyType: ExtractedField<string>
  propertyName: ExtractedField<string>
  location: ExtractedField<string>
  prefecture: ExtractedField<string>
  municipality: ExtractedField<string>
  nearestStation: ExtractedField<string>
  stationWalkingMinutes: ExtractedField<number>
  listPrice: ExtractedField<number>
  landArea: ExtractedField<number>
  buildingArea: ExtractedField<number>
  yearBuilt: ExtractedField<number>
  structure: ExtractedField<string>
  floors: ExtractedField<number>
  units: ExtractedField<number>
  roomLayout: ExtractedField<string>
  currentRent: ExtractedField<number>
  assumedFullRent: ExtractedField<number>
  annualRent: ExtractedField<number>
  occupancyRate: ExtractedField<number>
  vacancyRate: ExtractedField<number>
  managementFee: ExtractedField<number>
  repairFee: ExtractedField<number>
  propertyTax: ExtractedField<number>
  otherExpenses: ExtractedField<number>
  zoneType: ExtractedField<string>
  buildingCoverageRatio: ExtractedField<number>
  floorAreaRatio: ExtractedField<number>
  roadFacade: ExtractedField<string>
  parking: ExtractedField<string>
  repairHistory: ExtractedField<string>
  renovationHistory: ExtractedField<string>
}

export interface PropertyExtractionResult {
  emailId: string
  threadId: string
  originalEmail: string
  extractedData: ExtractedPropertyData
  extractedAt: Date
  model: string
  promptTokens: number
  completionTokens: number
}

export interface PropertyExtractionError {
  code: string
  message: string
  description?: string
  emailId?: string
}
