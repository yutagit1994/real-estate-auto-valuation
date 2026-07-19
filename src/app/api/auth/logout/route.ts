import { NextRequest, NextResponse } from 'next/server'
import { clearUserIdCookie } from '@/src/lib/session'

export async function POST(request: NextRequest) {
  try {
    const response = NextResponse.json({ success: true, message: 'Logged out successfully' })

    // Clear all authentication cookies
    const userIdCookie = clearUserIdCookie()
    response.cookies.set(userIdCookie.name, '', userIdCookie.options)

    response.cookies.delete('access_token')
    response.cookies.delete('refresh_token')
    response.cookies.delete('token_expires_at')

    return response
  } catch (error) {
    return NextResponse.json(
      {
        error: 'LOGOUT_ERROR',
        message: 'Failed to logout',
      },
      { status: 500 }
    )
  }
}
