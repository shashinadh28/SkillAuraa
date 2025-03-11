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
              !pathname?.startsWith('/forgot-password')) {
            console.log("Not authenticated, redirecting to login");
            router.push('/login');
          }
        } 
        // If authenticated, make sure user is in the correct dashboard
        else if (pathname === '/login' || pathname === '/register') {
          const dashboardPath = user.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student';
          console.log(`Redirecting to ${dashboardPath}`);
          router.push(dashboardPath);
        }
        // Handle root dashboard redirect
        else if (pathname === '/dashboard') {
          const dashboardPath = user.role === 'tutor' ? '/dashboard/tutor' : '/dashboard/student';
          console.log(`Redirecting to specific dashboard: ${dashboardPath}`);
          router.push(dashboardPath);
        }
        // Prevent student from accessing tutor pages and vice versa
        else if (user.role === 'student' && pathname?.startsWith('/dashboard/tutor')) {
          console.log("Student accessing tutor area, redirecting");
          router.push('/dashboard/student');
        }
        else if (user.role === 'tutor' && pathname?.startsWith('/dashboard/student')) {
          console.log("Tutor accessing student area, redirecting");
          router.push('/dashboard/tutor');
        }
      } finally {
        setIsRedirecting(false);
      }
    };

    handleRedirect();
  }, [user, loading, pathname, router]);

  return { loading: loading || isRedirecting };
}