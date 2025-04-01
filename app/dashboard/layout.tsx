"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layouts/Sidebar';
import { useAuthRedirect } from '@/hooks/use-auth-redirect';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import PendingApprovalModal from '@/components/ui/pending-approval-modal'; // Import the modal

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading: redirectLoading } = useAuthRedirect();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [showFallback, setShowFallback] = useState(false);
  const [showPendingModal, setShowPendingModal] = useState(false);
  
  // Handle timeout for loading state
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (authLoading || redirectLoading) {
        setShowFallback(true);
      }
    }, 3000);
    
    return () => clearTimeout(timeout);
  }, [authLoading, redirectLoading]);
  
  // Redirect if not authenticated after loading completes
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [authLoading, user, router]);

  // Show pending modal when user status is pending
  useEffect(() => {
    if (user?.status === 'pending') {
      setShowPendingModal(true);
    }
  }, [user]);

  if ((authLoading || redirectLoading) && !showFallback) {
    // Initial short loading state
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  if ((authLoading || redirectLoading) && showFallback) {
    // Fallback loading UI after timeout
    return (
      <div className="p-6">
        <div className="flex items-center space-x-4 mb-8">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div>
            <Skeleton className="h-6 w-[250px] mb-2" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        
        <div className="space-y-6">
          <Skeleton className="h-8 w-[300px]" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
            <Skeleton className="h-32 w-full rounded-md" />
          </div>
        </div>
      </div>
    );
  }

  // Show dashboard with sidebar when user is loaded
  if (user) {
    return (
      <>
        <Sidebar>{children}</Sidebar>
        {showPendingModal && user.status === 'pending' && (
          <PendingApprovalModal onClose={() => setShowPendingModal(false)} />
        )}
      </>
    );
  }
  
  // Default fallback - should not normally reach here
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-muted-foreground">Unable to load dashboard</p>
      </div>
    </div>
  );
}