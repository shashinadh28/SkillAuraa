'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import PendingApprovalModal from '@/components/ui/pending-approval-modal';

export default function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [showPendingModal, setShowPendingModal] = useState(false);

  useEffect(() => {
    if (user?.status === 'pending') {
      setShowPendingModal(true);
    }
  }, [user]);

  return (
    <>
      {children}
      {/* Show Pending Approval Modal if status is pending */}
      {showPendingModal && user?.status === 'pending' && (
        <PendingApprovalModal onClose={() => setShowPendingModal(false)} />
      )}
    </>
  );
}
