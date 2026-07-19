import { NextRequest, NextResponse } from 'next/server'
import { clearUserIdCookie } from '@/src/lib/session'

export async function POST(request: NextRequest) {
  try {
    const response = NextResponse.json({ success: true, message: 'Logged out successfully' })

    // Clear all authentication cookies
    const userIdCookie = clearUserIdCookie()
    response.cookies.set(userIdCookie.name, '', userIdCookie.options)

    response.cookies.set('access_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    })
    response.cookies.set('refresh_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    })
    response.cookies.set('token_expires_at', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    })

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
