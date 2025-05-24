"use client";

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

/**
 * Custom hook to handle authentication-based redirection and role-based access control.
 * Ensures users land on the correct dashboard or are blocked if not approved.
 */
export function useAuthRedirect() {
  const router = useRouter();             // Next.js router for navigation
  const pathname = usePathname();         // Current route path
  const { user, loading } = useAuth();    // Get user and loading state from auth hook
  const [isRedirecting, setIsRedirecting] = useState(false);  // Prevent multiple redirects

  useEffect(() => {
    if (loading) return;  // Wait until auth is done loading

    const handleRedirect = async () => {
      try {
        setIsRedirecting(true);

        // If user is not logged in and trying to access protected routes
        if (!user) {
          // Allow access only to auth pages (login, register, forgot-password)
          if (
            !pathname || (
              !pathname.startsWith('/login') &&
              !pathname.startsWith('/register') &&
              !pathname.startsWith('/forgot-password') &&
              !pathname.startsWith('/admin-login')
            )
          ) {
            console.log("User not authenticated. Redirecting to login...");
            router.push('/login');
          }
        }

        // If user is logged in but visiting /login or /register, redirect to their dashboard
        else if (pathname && (pathname === '/login' || pathname === '/register')) {
          let dashboardPath;
          if (user.role === 'admin') dashboardPath = '/dashboard/admin';
          else if (user.role === 'tutor') dashboardPath = '/dashboard/tutor';
          else dashboardPath = '/dashboard/student';

          console.log(`Redirecting authenticated user to ${dashboardPath}`);
          router.push(dashboardPath);
        }

        // If user lands on generic /dashboard, redirect them to their role-based dashboard
        else if (pathname && pathname === '/dashboard') {
          let dashboardPath;
          if (user.role === 'admin') dashboardPath = '/dashboard/admin';
          else if (user.role === 'tutor') dashboardPath = '/dashboard/tutor';
          else dashboardPath = '/dashboard/student';

          console.log(`Redirecting to specific dashboard: ${dashboardPath}`);
          router.push(dashboardPath);
        }

        // If the user is a tutor, handle status-based access (pending, rejected, approved)
        else if (user.role === 'tutor') {
          // Tutor trying to access tutor dashboard
          if (pathname && pathname.startsWith('/dashboard/tutor')) {
            if (user.status === 'pending') {
              alert('Your account is pending approval by admin.');
              router.push('/tutor-pending'); // Optional: Create this page
              return;
            } else if (user.status === 'rejected') {
              alert('Your account has been rejected by admin.');
              router.push('/tutor-rejected'); // Optional: Create this page
              return;
            }
            // If approved, allow access to tutor dashboard
          } 
          // Tutor trying to access unauthorized dashboard (student/admin)
          else if (pathname && (pathname.startsWith('/dashboard/admin') || pathname.startsWith('/dashboard/student'))) {
            console.log("Tutor accessing unauthorized area. Redirecting to tutor dashboard...");
            router.push('/dashboard/tutor');
          }
        }

        // If student tries to access tutor or admin area, block it
        else if (
          user.role === 'student' &&
          pathname &&
          (pathname.startsWith('/dashboard/tutor') || pathname.startsWith('/dashboard/admin'))
        ) {
          console.log("Student accessing unauthorized area. Redirecting to student dashboard...");
          router.push('/dashboard/student');
        }

        // If admin tries to access student or tutor area, block it
        else if (
          user.role === 'admin' &&
          pathname &&
          (pathname.startsWith('/dashboard/student') || pathname.startsWith('/dashboard/tutor'))
        ) {
          console.log("Admin accessing student/tutor area. Redirecting to admin dashboard...");
          router.push('/dashboard/admin');
        }
      } finally {
        setIsRedirecting(false); // Reset redirect flag
      }
    };

    handleRedirect();
  }, [user, loading, pathname, router]);

  // Return loading state (useful to block UI until redirection is complete)
  return { loading: loading || isRedirecting };
}
