import { logErrorSecurely } from '@/src/lib/error-logger'
import {
  saveProcessingRecord,
  getProcessingRecord,
  getProcessingLimitForDate,
  updateProcessingLimit,
  isDatabaseError,
  saveProperty,
  saveValuation,
  saveReplyDraft,
  logAuditEvent,
  getPropertyReplyDrafts,
} from '@/src/lib/mongodb-models'
import { fetchGmailMessagesByLabel, modifyGmailMessageLabel } from '@/src/lib/gmail'
import { extractPropertyInfoFromEmail } from '@/src/lib/property-extraction'
import { performValuation } from '@/src/lib/valuation-engine'
import { generateReplyEmail } from '@/src/lib/reply-generation'
import { createGmailDraft } from '@/src/lib/gmail-draft'
import type {
  BatchProcessingResult,
  MailValidationResult,
  ExtractedFieldValidation,
  BatchProcessingConfig,
} from '@/src/types/batch-processing'
import type { IProcessingRecord } from '@/src/types/mongodb-models'
import type { ExtractedPropertyData, ExtractedField } from '@/src/types/property-extraction'
import type { ValuationParams, PropertyType } from '@/src/types/valuation-engine'

export const DEFAULT_CONFIG: BatchProcessingConfig = {
  maxPerRun: 5,
  maxPerDay: 20,
  maxPerMonth: 500,
  openaiLimitPerDay: 2000000,
  openaiLimitPerMonth: 60000000,
}

function extractFieldValue<T>(field: ExtractedField<T> | undefined): T | null {
  if (!field) return null
  return field.value ?? null
}

function getFieldConfidence(field: ExtractedField<any> | undefined): number {
  if (!field) return 0
  return field.confidence ?? 0
}

export function validatePropertyEmail(emailBody: string): MailValidationResult {
  const issues: string[] = []
  let confidenceScore = 100

  if (!emailBody || emailBody.trim().length === 0) {
    return {
      isPropertyEmail: false,
      confidenceScore: 0,
      issues: ['メール本文が空'],
    }
  }

  const bodyLower = emailBody.toLowerCase()

  const hasAddress = /(?:東京|大阪|京都|東京都|大阪府|京都府|神奈川|埼玉|千葉)[^\n]*/i.test(emailBody)
  if (!hasAddress) {
    issues.push('住所が検出されない')
    confidenceScore -= 30
  }

  const typeKeywords = ['マンション', 'アパート', '一戸建て', 'ビル', 'オフィス', '土地']
  const hasPropertyType = typeKeywords.some((kw) => bodyLower.includes(kw.toLowerCase()))
  if (!hasPropertyType) {
    issues.push('物件タイプが検出されない')
    confidenceScore -= 30
  }

  const hasPrice = /(\d+)\s*万|(\d+)\s*円|価格|金額|坪価/i.test(emailBody)
  if (!hasPrice) {
    issues.push('金額情報が検出されない')
    confidenceScore -= 20
  }

  confidenceScore = Math.max(0, Math.min(100, confidenceScore))
  const isPropertyEmail = confidenceScore >= 40

  return {
    isPropertyEmail,
    confidenceScore,
    issues,
  }
}

export function validateExtractedFields(data: ExtractedPropertyData): ExtractedFieldValidation {
  const missingFields: string[] = []
  const lowConfidenceFields: string[] = []

  if (!extractFieldValue(data.location)) missingFields.push('location')
  if (!extractFieldValue(data.propertyType)) missingFields.push('propertyType')

  const minConfidence = 60
  if (getFieldConfidence(data.location) < minConfidence && extractFieldValue(data.location)) {
    lowConfidenceFields.push(`location(${getFieldConfidence(data.location)}%)`)
  }
  if (getFieldConfidence(data.propertyType) < minConfidence && extractFieldValue(data.propertyType)) {
    lowConfidenceFields.push(`propertyType(${getFieldConfidence(data.propertyType)}%)`)
  }

  const isValid = missingFields.length === 0
  let totalConfidence = 0
  let confidenceCount = 0

  Object.values(data).forEach((field) => {
    if (field && typeof field === 'object' && 'confidence' in field) {
      totalConfidence += field.confidence || 0
      confidenceCount++
    }
  })

  const confidenceScore = confidenceCount > 0 ? Math.round(totalConfidence / confidenceCount) : 50
  const requiresReview = lowConfidenceFields.length > 0 || (confidenceScore < 70 && isValid)

  return {
    isValid,
    confidenceScore,
    missingFields,
    lowConfidenceFields,
    requiresReview,
  }
}

export async function processBatch(
  accessToken: string,
  userId: string,
  config: BatchProcessingConfig = DEFAULT_CONFIG
): Promise<BatchProcessingResult> {
  const batchId = `batch-${Date.now()}-${Math.random().toString(36).substring(7)}`
  const details: IProcessingRecord[] = []
  let totalTokensUsed = 0

  try {
    const today = new Date().toISOString().split('T')[0]
    const dailyLimit = await getProcessingLimitForDate(userId, today)

    let dailyCount = 0
    let dailyTokens = 0
    if (dailyLimit && !isDatabaseError(dailyLimit)) {
      dailyCount = dailyLimit.processedCount
      dailyTokens = dailyLimit.openaiTotalTokens
    }

    if (dailyCount >= config.maxPerDay) {
      return {
        batchId,
        processedCount: 0,
        succeededCount: 0,
        reviewCount: 0,
        failedCount: 0,
        skippedCount: 0,
        details: [],
        totalTokensUsed: 0,
        timestamp: new Date(),
      }
    }

    if (dailyTokens >= config.openaiLimitPerDay) {
      return {
        batchId,
        processedCount: 0,
        succeededCount: 0,
        reviewCount: 0,
        failedCount: 0,
        skippedCount: 0,
        details: [],
        totalTokensUsed: 0,
        timestamp: new Date(),
      }
    }

    const messages = await fetchGmailMessagesByLabel(accessToken, ['査定候補'], config.maxPerRun)
    if ('code' in messages) {
      throw new Error(`Failed to fetch messages: ${(messages as any).message}`)
    }

    for (const message of messages) {
      if (dailyCount + details.filter((d) => d.status === 'completed').length >= config.maxPerDay) {
        break
      }

      let record: Omit<IProcessingRecord, '_id'> = {
        messageId: message.id,
        userId,
        threadId: message.threadId,
        status: 'in_progress',
        createdAt: new Date(),
      }

      try {
        const existing = await getProcessingRecord(message.id, userId)
        if (existing && !isDatabaseError(existing)) {
          record.status = 'skipped'
          record.completedAt = new Date()
          const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
          if (!isDatabaseError(savedRecord)) {
            details.push(savedRecord as IProcessingRecord)
          }
          continue
        }

        const emailValidation = validatePropertyEmail(message.snippet || '')
        if (!emailValidation.isPropertyEmail) {
          record.status = 'failed'
          record.error = { code: 'NOT_PROPERTY_EMAIL', message: 'Email is not about property' }
          record.completedAt = new Date()
          const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
          if (!isDatabaseError(savedRecord)) {
            details.push(savedRecord as IProcessingRecord)
          }
          continue
        }

        const extracted = await extractPropertyInfoFromEmail(message.snippet?.substring(0, 50000) || '')
        if ('code' in extracted) {
          record.status = 'failed'
          record.error = { code: 'EXTRACTION_ERROR', message: 'Failed to extract property info' }
          record.completedAt = new Date()
          const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
          if (!isDatabaseError(savedRecord)) {
            details.push(savedRecord as IProcessingRecord)
          }
          continue
        }

        const extractedData = extracted as ExtractedPropertyData
        const validation = validateExtractedFields(extractedData)

        if (!validation.isValid || validation.requiresReview) {
          record.status = 'completed'
          record.requiresReview = true
          record.reviewReason = validation.requiresReview ? 'Low confidence or missing fields' : 'Missing required fields'
          record.completedAt = new Date()
          await modifyGmailMessageLabel(accessToken, message.id, '査定要確認', 'add')
          const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
          if (!isDatabaseError(savedRecord)) {
            details.push(savedRecord as IProcessingRecord)
          }
          continue
        }

        const property = {
          userId,
          emailMessageId: message.id,
          threadId: message.threadId,
          propertyType: extractFieldValue(extractedData.propertyType) || 'unknown',
          address: extractFieldValue(extractedData.location) || '',
          price: extractFieldValue(extractedData.listPrice),
          extractedFields: extractedData,
          extractionMetadata: {
            extractedAt: new Date(),
            model: 'gpt-4o-mini',
            promptTokens: 0,
            completionTokens: 0,
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        const savedProperty = await saveProperty(property)
        if (isDatabaseError(savedProperty)) {
          record.status = 'failed'
          record.error = { code: 'PROPERTY_SAVE_ERROR', message: 'Failed to save property' }
          record.completedAt = new Date()
          const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
          if (!isDatabaseError(savedRecord)) {
            details.push(savedRecord as IProcessingRecord)
          }
          continue
        }

        const propertyId = (savedProperty._id as any).toString()

        const propertyType: PropertyType = extractFieldValue(extractedData.propertyType) === 'マンション' || extractFieldValue(extractedData.propertyType) === 'アパート'
          ? 'apartment'
          : 'other'

        const valuationParams: ValuationParams = {
          propertyType,
          annualRent: extractFieldValue(extractedData.annualRent),
          assumedFullRent: extractFieldValue(extractedData.assumedFullRent),
          occupancyRate: extractFieldValue(extractedData.occupancyRate),
          operatingExpenses: null,
          managementFeeRate: 0.05,
          repairFeeRate: 0.02,
          propertyTaxRate: 0.015,
          capitalizationRate: 0.05,
          landArea: extractFieldValue(extractedData.landArea),
          buildingArea: extractFieldValue(extractedData.buildingArea),
          landPrice: null,
          buildingUnitPrice: null,
          yearBuilt: extractFieldValue(extractedData.yearBuilt),
          structure: extractFieldValue(extractedData.structure),
          askingPrice: extractFieldValue(extractedData.listPrice),
          desiredDiscountRate: 0.1,
          targetCapRate: 0.05,
          acquisitionCostRate: 0.07,
          renovationBudget: null,
          additionalCost: null,
          minimumCashFlow: 0,
        }

        const valuationResult = await performValuation(valuationParams)

        const valuation = {
          propertyId,
          userId,
          incomeApproach: valuationResult.valuationApproaches.incomeApproach,
          comparableApproach: valuationResult.valuationApproaches.comparableApproach,
          costApproach: valuationResult.valuationApproaches.costApproach,
          aggregatedValue: valuationResult.valuationApproaches.aggregatedValue,
          recommendedOfferPrice: valuationResult.offerPrices.recommendedOfferPrice,
          maximumOfferPrice: valuationResult.offerPrices.maximumOfferPrice,
          investmentDecision: valuationResult.investmentDecision,
          assumptions: valuationResult.valuationApproaches.metadata.assumptions,
          dataSources: valuationResult.valuationApproaches.metadata.dataSources,
          calculationVersion: valuationResult.calculationVersion,
          createdAt: new Date(),
          updatedAt: new Date(),
        }

        const savedValuation = await saveValuation(valuation)
        if (isDatabaseError(savedValuation)) {
          record.status = 'failed'
          record.error = { code: 'VALUATION_ERROR', message: 'Failed to save valuation' }
          record.completedAt = new Date()
          await saveProcessingRecord(record as IProcessingRecord)
          continue
        }

        const valuationId = (savedValuation._id as any).toString()

        const reply = await generateReplyEmail({
          propertyId,
          propertyData: {
            address: extractFieldValue(extractedData.location),
            propertyType: extractFieldValue(extractedData.propertyType),
            listPrice: extractFieldValue(extractedData.listPrice),
            location: extractFieldValue(extractedData.location),
            buildingArea: extractFieldValue(extractedData.buildingArea),
            landArea: extractFieldValue(extractedData.landArea),
            yearBuilt: extractFieldValue(extractedData.yearBuilt),
            structure: extractFieldValue(extractedData.structure),
            units: extractFieldValue(extractedData.units),
            annualRent: extractFieldValue(extractedData.annualRent),
            occupancyRate: extractFieldValue(extractedData.occupancyRate),
          },
          valuationData: {
            incomeApproachValue: valuationResult.valuationApproaches.incomeApproach.value,
            incomeApproachNOI: valuationResult.valuationApproaches.incomeApproach.noi,
            comparableApproachValue: valuationResult.valuationApproaches.comparableApproach.value,
            comparableCount: valuationResult.valuationApproaches.comparableApproach.comparableCount,
            costApproachValue: valuationResult.valuationApproaches.costApproach.value,
            landValue: valuationResult.valuationApproaches.costApproach.landValue,
            aggregatedValue: valuationResult.valuationApproaches.aggregatedValue,
            recommendedOfferPrice: valuationResult.offerPrices.recommendedOfferPrice,
            maximumOfferPrice: valuationResult.offerPrices.maximumOfferPrice,
            investmentDecision: valuationResult.investmentDecision,
            assumptions: valuationResult.valuationApproaches.metadata.assumptions,
            dataSources: valuationResult.valuationApproaches.metadata.dataSources,
          },
          emailData: {
            originalMessageId: message.id,
            threadId: message.threadId,
            senderEmail: null,
          },
        })

        if ('code' in reply) {
          record.status = 'failed'
          record.error = { code: 'REPLY_ERROR', message: 'Failed to generate reply' }
          record.requiresReview = true
          record.reviewReason = 'Reply generation failed'
          record.completedAt = new Date()
          await saveProcessingRecord(record as IProcessingRecord)
          await modifyGmailMessageLabel(accessToken, message.id, '査定要確認', 'add')
          continue
        }

        const existingDrafts = await getPropertyReplyDrafts(propertyId, userId)
        if (!isDatabaseError(existingDrafts) && existingDrafts.length > 0) {
          record.status = 'completed'
          record.result = {
            propertyId,
            valuationId,
            draftId: existingDrafts[0]._id?.toString(),
          }
          record.completedAt = new Date()
          await saveProcessingRecord(record as IProcessingRecord)
          await modifyGmailMessageLabel(accessToken, message.id, '査定済み', 'add')
          continue
        }

        const draft = await createGmailDraft({
          threadId: message.threadId,
          originalMessageId: message.id,
          recipientEmail: null,
          subject: reply.subject,
          body: reply.body,
          accessToken,
        })

        if ('code' in draft) {
          record.status = 'failed'
          record.error = { code: 'DRAFT_ERROR', message: 'Failed to create draft' }
          record.requiresReview = true
          record.reviewReason = 'Draft creation failed'
          record.completedAt = new Date()
          await saveProcessingRecord(record as IProcessingRecord)
          await modifyGmailMessageLabel(accessToken, message.id, '査定要確認', 'add')
          continue
        }

        const draftId = draft.draftId

        await saveReplyDraft({
          propertyId,
          userId,
          gmailMessageId: message.id,
          threadId: message.threadId,
          subject: reply.subject,
          body: reply.body,
          status: 'draft',
          createdAt: new Date(),
          updatedAt: new Date(),
        })

        record.status = 'completed'
        record.result = { propertyId, valuationId, draftId }
        record.completedAt = new Date()

        await modifyGmailMessageLabel(accessToken, message.id, '査定済み', 'add')
        await modifyGmailMessageLabel(accessToken, message.id, '査定候補', 'remove')

        await logAuditEvent({
          userId,
          action: 'BATCH_PROCESS_SUCCESS',
          entityType: 'property',
          entityId: propertyId,
          metadata: { messageId: message.id, draftId },
          createdAt: new Date(),
        })

        const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
        if (!isDatabaseError(savedRecord)) {
          details.push(savedRecord as IProcessingRecord)
        }

        if (record.status === 'completed') {
          await updateProcessingLimit(userId, today, 1, 0)
        }
      } catch (error) {
        logErrorSecurely('processBatch-email', error)
        record.status = 'failed'
        record.error = { code: 'UNKNOWN_ERROR', message: 'Unexpected error' }
        record.completedAt = new Date()
        const savedRecord = await saveProcessingRecord(record as IProcessingRecord)
        if (!isDatabaseError(savedRecord)) {
          details.push(savedRecord as IProcessingRecord)
        }
        try {
          await modifyGmailMessageLabel(accessToken, record.messageId, '査定エラー', 'add')
        } catch {
          // Ignore label error
        }
      }
    }

    return {
      batchId,
      processedCount: details.length,
      succeededCount: details.filter((d) => d.status === 'completed' && !d.requiresReview).length,
      reviewCount: details.filter((d) => d.requiresReview).length,
      failedCount: details.filter((d) => d.status === 'failed').length,
      skippedCount: details.filter((d) => d.status === 'skipped').length,
      details: details.map((d) => ({
        ...d,
        _id: d._id ? (d._id as any).toString() : undefined,
      })) as any,
      totalTokensUsed,
      timestamp: new Date(),
    }
  } catch (error) {
    logErrorSecurely('processBatch', error)
    return {
      batchId,
      processedCount: details.length,
      succeededCount: details.filter((d) => d.status === 'completed' && !d.requiresReview).length,
      reviewCount: details.filter((d) => d.requiresReview).length,
      failedCount: details.filter((d) => d.status === 'failed').length,
      skippedCount: details.filter((d) => d.status === 'skipped').length,
      details: details.map((d) => ({
        ...d,
        _id: d._id ? (d._id as any).toString() : undefined,
      })) as any,
      totalTokensUsed,
      timestamp: new Date(),
    }
  }
}

export { BatchProcessingConfig, BatchProcessingResult }
