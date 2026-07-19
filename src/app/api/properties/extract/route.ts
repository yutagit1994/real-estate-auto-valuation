import { NextRequest, NextResponse } from 'next/server'
import { extractPropertyInfoFromEmail } from '@/src/lib/property-extraction'
import type { PropertyExtractionResult } from '@/src/types/property-extraction'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { emailId, threadId, emailBody } = body

    if (!emailId || !threadId || !emailBody) {
      return NextResponse.json(
        {
          error: 'MISSING_PARAMS',
          message: 'Missing required parameters: emailId, threadId, emailBody',
        },
        { status: 400 }
      )
    }

    if (typeof emailBody !== 'string' || emailBody.trim().length === 0) {
      return NextResponse.json(
        {
          error: 'INVALID_EMAIL',
          message: 'Email body must be a non-empty string',
        },
        { status: 400 }
      )
    }

    const extractedData = await extractPropertyInfoFromEmail(emailBody)

    if ('code' in extractedData) {
      return NextResponse.json(extractedData, { status: 400 })
    }

    const result: PropertyExtractionResult = {
      emailId,
      threadId,
      originalEmail: emailBody,
      extractedData,
      extractedAt: new Date(),
      model: 'gpt-3.5-turbo',
      promptTokens: 0,
      completionTokens: 0,
    }

    return NextResponse.json({
      success: true,
      result,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: 'An error occurred during property information extraction',
      },
      { status: 500 }
    )
  }
}
