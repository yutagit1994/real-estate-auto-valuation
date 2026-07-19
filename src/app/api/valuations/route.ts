import { NextRequest, NextResponse } from 'next/server'
import { saveValuation, isDatabaseError, logAuditEvent } from '@/src/lib/mongodb-models'
import { getUserIdFromRequest } from '@/src/lib/session'
import type { IValuation, IAuditLog } from '@/src/types/mongodb-models'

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

    const valuation: Omit<IValuation, '_id'> = {
      propertyId: body.propertyId,
      userId,
      incomeApproach: body.incomeApproach,
      comparableApproach: body.comparableApproach,
      costApproach: body.costApproach,
      aggregatedValue: body.aggregatedValue,
      recommendedOfferPrice: body.recommendedOfferPrice,
      maximumOfferPrice: body.maximumOfferPrice,
      investmentDecision: body.investmentDecision,
      assumptions: body.assumptions,
      dataSources: body.dataSources,
      calculationVersion: body.calculationVersion,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await saveValuation(valuation)

    if (isDatabaseError(result)) {
      return NextResponse.json(result, { status: 400 })
    }

    // Log audit event
    const auditLog: Omit<IAuditLog, '_id'> = {
      userId,
      action: 'CREATE',
      entityType: 'valuation',
      entityId: result._id?.toString() || '',
      metadata: { propertyId: body.propertyId },
      createdAt: new Date(),
    }

    await logAuditEvent(auditLog)

    return NextResponse.json({ success: true, valuation: result }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to save valuation',
      },
      { status: 500 }
    )
  }
}
