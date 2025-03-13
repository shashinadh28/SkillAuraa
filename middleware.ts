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
    '/admin-login', // Add admin login to public paths
    '/forgot-password', // Add forgot password
    '/reset-password', // Add reset password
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
  if (request.nextUrl.pathname.startsWith('/dashboard/admin') && userRole?.value !== 'admin') {
    // Non-admin users trying to access admin dashboard
    const redirectPath = userRole?.value === 'tutor' ? '/dashboard/tutor' : '/dashboard/student';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }
  
  if (request.nextUrl.pathname.startsWith('/dashboard/tutor') && userRole?.value !== 'tutor') {
    // Non-tutors trying to access tutor dashboard
    const redirectPath = userRole?.value === 'admin' ? '/dashboard/admin' : '/dashboard.student';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  if (request.nextUrl.pathname.startsWith('/dashboard/student') && userRole?.value !== 'student') {
    // Non-students trying to access student dashboard
    const redirectPath = userRole?.value === 'admin' ? '/dashboard/admin' : '/dashboard/tutor';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/courses/:path*',
  ],
};