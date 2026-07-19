import { NextRequest, NextResponse } from 'next/server'
import { saveProperty, getUserProperties, isDatabaseError } from '@/src/lib/mongodb-models'
import { getUserIdFromRequest } from '@/src/lib/session'
import type { IProperty } from '@/src/types/mongodb-models'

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

    const property: Omit<IProperty, '_id'> = {
      userId,
      emailMessageId: body.emailMessageId,
      threadId: body.threadId,
      propertyType: body.propertyType,
      address: body.address,
      price: body.price || null,
      extractedFields: body.extractedFields,
      extractionMetadata: body.extractionMetadata,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await saveProperty(property)

    if (isDatabaseError(result)) {
      return NextResponse.json(result, { status: 400 })
    }

    return NextResponse.json({ success: true, property: result }, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to save property',
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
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

    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '50')

    const result = await getUserProperties(userId, Math.min(limit, 100))

    if (isDatabaseError(result)) {
      return NextResponse.json(result, { status: 400 })
    }

    return NextResponse.json({ success: true, properties: result }, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'Failed to fetch properties',
      },
      { status: 500 }
    )
  }
}
