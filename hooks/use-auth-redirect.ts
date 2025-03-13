"use client";

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';

export function useAuthRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (loading) return;

    const handleRedirect = async () => {
      try {
        setIsRedirecting(true);

        // If not authenticated and not on auth pages, redirect to login
        if (!user) {
          if (!pathname?.startsWith('/login') &&
            !pathname?.startsWith('/register') &&
            !pathname?.startsWith('/forgot-password') &&
            !pathname?.startsWith('/admin-login')) { // Allow access to admin login
            console.log("Not authenticated, redirecting to login");
            router.push('/login');
          }
        }
        // If authenticated, make sure user is in the correct dashboard
        else if (pathname === '/login' || pathname === '/register') {
          // Handle redirection based on role including admin
          let dashboardPath;
          if (user.role === 'admin') {
            dashboardPath = '/dashboard/admin';
          } else if (user.role === 'tutor') {
            dashboardPath = '/dashboard/tutor';
          } else {
            dashboardPath = '/dashboard/student';
          }
          console.log(`Redirecting to ${dashboardPath}`);
          router.push(dashboardPath);
        }
        // Handle root dashboard redirect
        else if (pathname === '/dashboard') {
          // Include admin in role-based redirection
          let dashboardPath;
          if (user.role === 'admin') {
            dashboardPath = '/dashboard/admin';
          } else if (user.role === 'tutor') {
            dashboardPath = '/dashboard/tutor';
          } else {
            dashboardPath = '/dashboard/student';
          }
          console.log(`Redirecting to specific dashboard: ${dashboardPath}`);
          router.push(dashboardPath);
        }
        // Prevent access to dashboards that don't match the user's role
        else if (user.role === 'student' &&
          (pathname?.startsWith('/dashboard/tutor') || pathname?.startsWith('/dashboard/admin'))) {
          console.log("Student accessing unauthorized area, redirecting");
          router.push('/dashboard/student');
        }
        else if (user.role === 'tutor' &&
          (pathname?.startsWith('/dashboard/student') || pathname?.startsWith('/dashboard/admin'))) {
          console.log("Tutor accessing unauthorized area, redirecting");
          router.push('/dashboard/tutor');
        }
        else if (user.role === 'admin' &&
          (pathname?.startsWith('/dashboard/student') || pathname?.startsWith('/dashboard/tutor'))) {
          console.log("Admin accessing student/tutor area, redirecting");
          router.push('/dashboard/admin');
        }
      } finally {
        setIsRedirecting(false);
      }
    };

    handleRedirect();
  }, [user, loading, pathname, router]);

  return { loading: loading || isRedirecting };
}