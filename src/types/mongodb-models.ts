import type { ObjectId } from 'mongodb'
import type { ExtractedPropertyData } from '@/src/types/property-extraction'
import type { IncomeApproachResult, ComparableApproachResult, CostApproachResult } from '@/src/types/valuation-engine'

export interface IProperty {
  _id?: ObjectId
  userId: string
  emailMessageId: string
  threadId: string
  propertyType: string
  address: string
  price: number | null
  extractedFields: ExtractedPropertyData
  extractionMetadata: {
    extractedAt: Date
    model: string
    promptTokens: number
    completionTokens: number
  }
  createdAt: Date
  updatedAt: Date
}

export interface IValuation {
  _id?: ObjectId
  propertyId: string
  userId: string
  incomeApproach: {
    noi: number | null
    capitalizationRate: number | null
    value: number | null
  }
  comparableApproach: {
    comparableCount: number
    adjustedAveragePrice: number | null
    value: number | null
  }
  costApproach: {
    landValue: number | null
    buildingReplacementCost: number | null
    depreciation: number | null
    value: number | null
  }
  aggregatedValue: number | null
  recommendedOfferPrice: number | null
  maximumOfferPrice: number | null
  investmentDecision: string
  assumptions: Record<string, string | number | boolean>
  dataSources: string[]
  calculationVersion: string
  createdAt: Date
  updatedAt: Date
}

export interface IComparableProperty {
  _id?: ObjectId
  propertyId: string
  source: string
  sourceId: string
  transactionPrice: number
  transactionDate: Date
  location: string
  area: number
  builtYear: number
  structure: string
  propertyType: string
  similarityScore: number
  createdAt: Date
}

export interface IReplyDraft {
  _id?: ObjectId
  propertyId: string
  userId: string
  gmailMessageId: string
  threadId: string
  subject: string
  body: string
  status: 'draft' | 'sent' | 'failed'
  createdAt: Date
  updatedAt: Date
}

export interface IAuditLog {
  _id?: ObjectId
  userId: string
  action: string
  entityType: 'property' | 'valuation' | 'comparable' | 'reply_draft'
  entityId: string
  metadata: Record<string, unknown>
  createdAt: Date
}

export interface IProcessingRecord {
  _id?: ObjectId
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

export interface IProcessingLimit {
  _id?: ObjectId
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

export interface DatabaseError {
  code: string
  message: string
  details?: string
}
