import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const authToken = request.cookies.get('auth_token');
  const userRole = request.cookies.get('user_role');

  // Public paths that don't require authentication
  const publicPaths = [
    '/',
    '/login',
    '/register',
    '/courses',
    '/api/auth',
  ];

  // Check if the path is public
  if (publicPaths.some(path => request.nextUrl.pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // If no auth token, redirect to login
  if (!authToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Role-based access control
  if (request.nextUrl.pathname.startsWith('/dashboard/tutor') && userRole?.value !== 'tutor') {
    return NextResponse.redirect(new URL('/dashboard/student', request.url));
  }

  if (request.nextUrl.pathname.startsWith('/dashboard/student') && userRole?.value !== 'student') {
    return NextResponse.redirect(new URL('/dashboard/tutor', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/courses/:path*',
  ],
};