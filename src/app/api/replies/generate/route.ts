import { NextRequest, NextResponse } from 'next/server'
import { ObjectId } from 'mongodb'
import { generateReplyEmail } from '@/src/lib/reply-generation'
import {
  getProperty,
  getPropertyValuationHistory,
  saveReplyDraft,
  isDatabaseError,
  logAuditEvent,
} from '@/src/lib/mongodb-models'
import { getUserIdFromRequest } from '@/src/lib/session'
import { isReplyGenerationError } from '@/src/types/reply-generation'
import type { ReplyGenerationInput } from '@/src/types/reply-generation'
import type { IAuditLog } from '@/src/types/mongodb-models'

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserIdFromRequest(request)

    if (!userId) {
      return NextResponse.json(
        {
          error: 'UNAUTHORIZED',
          message: 'User not authenticated',
        },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { propertyId } = body

    if (!propertyId || !ObjectId.isValid(propertyId)) {
      return NextResponse.json(
        {
          error: 'INVALID_PROPERTY_ID',
          message: 'Valid property ID is required',
        },
        { status: 400 }
      )
    }

    // Fetch property
    const propertyResult = await getProperty(propertyId, userId)
    if (isDatabaseError(propertyResult)) {
      return NextResponse.json(propertyResult, { status: 400 })
    }
    if (!propertyResult) {
      return NextResponse.json(
        {
          error: 'PROPERTY_NOT_FOUND',
          message: 'Property not found',
        },
        { status: 404 }
      )
    }

    // Fetch latest valuation
    const valuationResult = await getPropertyValuationHistory(propertyId, userId)
    if (isDatabaseError(valuationResult)) {
      return NextResponse.json(valuationResult, { status: 400 })
    }

    const valuation = valuationResult.length > 0 ? valuationResult[0] : null
    if (!valuation) {
      return NextResponse.json(
        {
          error: 'VALUATION_NOT_FOUND',
          message: 'No valuation found for this property',
        },
        { status: 404 }
      )
    }

    const extracted = propertyResult.extractedFields

    // Build reply generation input
    const replyInput: ReplyGenerationInput = {
      propertyId,
      propertyData: {
        address: propertyResult.address || null,
        propertyType: propertyResult.propertyType || null,
        listPrice: propertyResult.price,
        location:
          extracted.location?.value ||
          (typeof extracted.location === 'object' &&
          extracted.location !== null &&
          'value' in extracted.location
            ? extracted.location.value
            : null),
        buildingArea:
          extracted.buildingArea?.value ||
          (typeof extracted.buildingArea === 'object' &&
          extracted.buildingArea !== null &&
          'value' in extracted.buildingArea
            ? extracted.buildingArea.value
            : null),
        landArea:
          extracted.landArea?.value ||
          (typeof extracted.landArea === 'object' &&
          extracted.landArea !== null &&
          'value' in extracted.landArea
            ? extracted.landArea.value
            : null),
        yearBuilt:
          extracted.yearBuilt?.value ||
          (typeof extracted.yearBuilt === 'object' &&
          extracted.yearBuilt !== null &&
          'value' in extracted.yearBuilt
            ? extracted.yearBuilt.value
            : null),
        structure:
          extracted.structure?.value ||
          (typeof extracted.structure === 'object' &&
          extracted.structure !== null &&
          'value' in extracted.structure
            ? extracted.structure.value
            : null),
        units:
          extracted.units?.value ||
          (typeof extracted.units === 'object' &&
          extracted.units !== null &&
          'value' in extracted.units
            ? extracted.units.value
            : null),
        annualRent:
          extracted.annualRent?.value ||
          (typeof extracted.annualRent === 'object' &&
          extracted.annualRent !== null &&
          'value' in extracted.annualRent
            ? extracted.annualRent.value
            : null),
        occupancyRate:
          extracted.occupancyRate?.value ||
          (typeof extracted.occupancyRate === 'object' &&
          extracted.occupancyRate !== null &&
          'value' in extracted.occupancyRate
            ? extracted.occupancyRate.value
            : null),
      },
      valuationData: {
        incomeApproachValue: valuation.incomeApproach.value,
        incomeApproachNOI: valuation.incomeApproach.noi,
        comparableApproachValue: valuation.comparableApproach.value,
        comparableCount: valuation.comparableApproach.comparableCount,
        costApproachValue: valuation.costApproach.value,
        landValue: valuation.costApproach.landValue,
        aggregatedValue: valuation.aggregatedValue,
        recommendedOfferPrice: valuation.recommendedOfferPrice,
        maximumOfferPrice: valuation.maximumOfferPrice,
        investmentDecision: valuation.investmentDecision,
        assumptions: valuation.assumptions,
        dataSources: valuation.dataSources,
      },
      emailData: {
        originalMessageId: propertyResult.emailMessageId,
        threadId: propertyResult.threadId,
        senderEmail: null, // Would need to fetch from Gmail API if needed
      },
    }

    // Generate reply email
    const replyResult = await generateReplyEmail(replyInput)

    if (isReplyGenerationError(replyResult)) {
      return NextResponse.json(
        {
          error: replyResult.code,
          message: replyResult.message,
          details: replyResult.details,
        },
        { status: 400 }
      )
    }

    // Save reply draft
    const draftToSave = {
      propertyId,
      userId,
      gmailMessageId: propertyResult.emailMessageId,
      threadId: propertyResult.threadId,
      subject: replyResult.subject,
      body: replyResult.body,
      status: 'draft' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const saveResult = await saveReplyDraft(draftToSave)

    if (isDatabaseError(saveResult)) {
      return NextResponse.json(saveResult, { status: 500 })
    }

    // Log audit event
    const auditLog: Omit<IAuditLog, '_id'> = {
      userId,
      action: 'CREATE',
      entityType: 'reply_draft',
      entityId: saveResult._id?.toString() || '',
      metadata: { propertyId },
      createdAt: new Date(),
    }
    await logAuditEvent(auditLog)

    return NextResponse.json(
      {
        success: true,
        draft: saveResult,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Reply generation error:', error)
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to generate reply',
      },
      { status: 500 }
    )
  }
}
