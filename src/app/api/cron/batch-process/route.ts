import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (!cronSecret) {
      return NextResponse.json(
        { error: 'CRON_SECRET_NOT_SET', message: 'Server configuration error' },
        { status: 500 }
      )
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'UNAUTHORIZED', message: 'Missing authorization header' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)
    if (token !== cronSecret) {
      return NextResponse.json(
        { error: 'INVALID_SECRET', message: 'Invalid CRON_SECRET' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Cron job triggered',
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Failed to process cron job' },
      { status: 500 }
    )
  }
}
