"use client";

import { createContext, useContext, useEffect, useState } from 'react';
import { User } from '@/types/user';
import { useAuth } from '@/hooks/use-auth';
import PendingApprovalModal from '@/components/ui/pending-approval-modal'; // Import the modal

interface AuthContextType {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [showPendingModal, setShowPendingModal] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Show modal when user status is pending
    if (user?.status === 'pending') {
      setShowPendingModal(true);
    }
  }, [user]);

  if (!mounted) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
      {showPendingModal && user?.status === 'pending' && (
        <PendingApprovalModal onClose={() => setShowPendingModal(false)} />
      )}
    </AuthContext.Provider>
  );
}

export const useAuthContext = () => useContext(AuthContext);