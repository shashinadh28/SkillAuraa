import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const { pathname } = req.nextUrl

    // Allow access to auth pages and complete-profile page
    if (
      pathname.startsWith('/auth/') ||
      pathname.startsWith('/complete-profile') ||
      pathname.startsWith('/api/auth/') ||
      pathname === '/' ||
      pathname.startsWith('/_next/') ||
      pathname.startsWith('/favicon.ico') ||
      pathname.startsWith('/login') ||
      pathname.startsWith('/register') ||
      pathname.startsWith('/courses') ||
      pathname.startsWith('/admin-login') ||
      pathname.startsWith('/forgot-password') ||
      pathname.startsWith('/reset-password')
    ) {
      return NextResponse.next()
    }

    // Handle generic /dashboard route - redirect to role-specific dashboard
    if (pathname === '/dashboard' && token) {
      const redirectPath = token.role === 'admin' ? '/dashboard/admin' : 
                          token.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student'
      return NextResponse.redirect(new URL(redirectPath, req.url))
    }

    // Role-based access control
    if (pathname.startsWith('/dashboard/admin') && token?.role !== 'admin') {
      const redirectPath = token?.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student'
      return NextResponse.redirect(new URL(redirectPath, req.url))
    }
    
    if (pathname.startsWith('/dashboard/tutor') && token?.role !== 'tutor') {
      const redirectPath = token?.role === 'admin' ? '/dashboard/admin' : '/dashboard/student'
      return NextResponse.redirect(new URL(redirectPath, req.url))
    }

    if (pathname.startsWith('/dashboard/student') && token?.role !== 'student') {
      const redirectPath = token?.role === 'admin' ? '/dashboard/admin' : '/dashboard/tutor'
      return NextResponse.redirect(new URL(redirectPath, req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        
        // Allow public routes
        if (
          pathname === '/' ||
          pathname.startsWith('/auth/') ||
          pathname.startsWith('/complete-profile') ||
          pathname.startsWith('/api/auth/') ||
          pathname.startsWith('/_next/') ||
          pathname.startsWith('/favicon.ico') ||
          pathname.startsWith('/login') ||
          pathname.startsWith('/register') ||
          pathname.startsWith('/courses') ||
          pathname.startsWith('/admin-login') ||
          pathname.startsWith('/forgot-password') ||
          pathname.startsWith('/reset-password')
        ) {
          return true
        }

        // Require authentication for protected routes
        return !!token
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images (static image files)
     * - videos (static video files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images|videos).*)',
  ],
}