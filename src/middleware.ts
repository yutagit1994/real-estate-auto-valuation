import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const userIdCookie = request.cookies.get('user_id')
  const pathname = request.nextUrl.pathname

  // Allow login and root pages
  if (pathname === '/' || pathname === '/login' || pathname.startsWith('/api/auth')) {
    return NextResponse.next()
  }

  // Redirect to login if no user_id cookie
  if (!userIdCookie) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
