export interface ReplyGenerationInput {
  propertyId: string
  propertyData: {
    address: string | null
    propertyType: string | null
    listPrice: number | null
    location: string | null
    buildingArea: number | null
    landArea: number | null
    yearBuilt: number | null
    structure: string | null
    units: number | null
    annualRent: number | null
    occupancyRate: number | null
  }
  valuationData: {
    incomeApproachValue: number | null
    incomeApproachNOI: number | null
    comparableApproachValue: number | null
    comparableCount: number
    costApproachValue: number | null
    landValue: number | null
    aggregatedValue: number | null
    recommendedOfferPrice: number | null
    maximumOfferPrice: number | null
    investmentDecision: string
    assumptions: Record<string, string | number | boolean>
    dataSources: string[]
  }
  emailData: {
    originalMessageId: string
    threadId: string
    senderEmail: string | null
  }
}

export interface ReplyGenerationResult {
  subject: string
  body: string
  properties: {
    originalMessageId: string
    threadId: string
    senderEmail: string | null
  }
}

export interface ReplyGenerationError {
  code: string
  message: string
  details?: string
}

export function isReplyGenerationError(
  value: unknown
): value is ReplyGenerationError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value
  )
}
