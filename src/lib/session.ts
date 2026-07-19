import { NextRequest } from 'next/server'

export async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  try {
    const userId = request.cookies.get('user_id')?.value

    if (!userId) {
      return null
    }

    try {
      // Validate that it's a valid MongoDB ObjectId format
      if (!/^[0-9a-f]{24}$/i.test(userId)) {
        return null
      }
    } catch {
      return null
    }

    return userId
  } catch {
    return null
  }
}

export function setUserIdCookie(userId: string): { name: string; value: string; options: any } {
  return {
    name: 'user_id',
    value: userId,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    },
  }
}

export function clearUserIdCookie(): { name: string; options: any } {
  return {
    name: 'user_id',
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 0,
    },
  }
}
