export interface ProcessingRecord {
  _id?: string
  messageId: string
  userId: string
  threadId: string
  status: 'completed' | 'failed' | 'in_progress' | 'skipped'
  result?: {
    propertyId?: string
    valuationId?: string
    draftId?: string
  }
  error?: {
    code: string
    message: string
  }
  requiresReview?: boolean
  reviewReason?: string
  createdAt: Date
  completedAt?: Date
}

export interface ProcessingLimit {
  _id?: string
  userId: string
  date: string // YYYY-MM-DD
  processedCount: number
  openaiInputTokens: number
  openaiOutputTokens: number
  openaiTotalTokens: number
  limitPerDay: number
  limitPerMonth: number
  createdAt: Date
  updatedAt: Date
}

export interface BatchProcessingResult {
  batchId: string
  processedCount: number
  succeededCount: number
  reviewCount: number
  failedCount: number
  skippedCount: number
  details: Array<Omit<ProcessingRecord, '_id'> & { _id?: string }>
  totalTokensUsed: number
  timestamp: Date
}

export interface BatchProcessingConfig {
  maxPerRun: number
  maxPerDay: number
  maxPerMonth: number
  openaiLimitPerDay: number
  openaiLimitPerMonth: number
}

export interface MailValidationResult {
  isPropertyEmail: boolean
  confidenceScore: number
  issues: string[]
}

export interface ExtractedFieldValidation {
  isValid: boolean
  confidenceScore: number
  missingFields: string[]
  lowConfidenceFields: string[]
  requiresReview: boolean
}
