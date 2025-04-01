"use client";

import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export function useUsers() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approveTutor = async (userId: string) => {
    try {
      setLoading(true);
      await updateDoc(doc(db, 'users', userId), {
        status: 'approved',
        approvedAt: new Date(), // Optional: Add timestamp
      });
    } catch (err) {
      setError('Failed to approve tutor');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const rejectTutor = async (userId: string) => {
    try {
      setLoading(true);
      await updateDoc(doc(db, 'users', userId), {
        status: 'rejected',
        rejectedAt: new Date(), // Optional: Add timestamp
      });
    } catch (err) {
      setError('Failed to reject tutor');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    approveTutor,
    rejectTutor,
  };
}
