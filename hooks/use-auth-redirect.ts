"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from './use-auth';

export function useAuthRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // If not logged in, redirect to login except for public pages
        if (!pathname.match(/^(\/|\/login|\/register|\/courses)$/)) {
          router.push('/login');
        }
      } else {
        // Redirect based on role if trying to access wrong area
        const isInStudentArea = pathname.startsWith('/dashboard/student');
        const isInTutorArea = pathname.startsWith('/dashboard/tutor');

        if (user.role === 'student' && isInTutorArea) {
          router.push('/dashboard/student');
        } else if (user.role === 'tutor' && isInStudentArea) {
          router.push('/dashboard/tutor');
        }
      }
    }
  }, [user, loading, pathname]);

  return { user, loading };
}