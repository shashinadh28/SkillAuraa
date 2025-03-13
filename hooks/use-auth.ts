"use client";

import { useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  confirmPasswordReset,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import { User, UserRole } from '@/types/user';

interface ProfileUpdateData {
  name?: string;
  skills?: string[];
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    console.log("useAuth hook initialized");
    let unsubscribe: () => void;
    
    const initialize = async () => {
      try {
        const storedUserId = localStorage.getItem('userId');
        
        if (storedUserId) {
          console.log("Found stored userId:", storedUserId);
          await fetchUser(storedUserId);
        } 
        
        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          console.log("Auth state changed:", firebaseUser?.uid);
          if (firebaseUser) {
            await fetchUser(firebaseUser.uid);
          } else {
            console.log("No user from Firebase auth");
            setUser(null);
            localStorage.removeItem('userId');
          }
          setLoading(false);
        });
        
        setInitialized(true);
      } catch (err) {
        console.error("Error in auth initialization:", err);
        setLoading(false);
        setError("Failed to initialize authentication");
      }
    };
    
    initialize();
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const fetchUser = async (userId: string) => {
    try {
      console.log("Fetching user data for:", userId);
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        console.log("User document found");
        const userData = userDoc.data();
        setUser({ id: userId, ...userData } as User);
        localStorage.setItem('userId', userId);
      } else {
        console.log("User document not found");
        setUser(null);
        localStorage.removeItem('userId');
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Error fetching user data');
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (
    email: string, 
    password: string, 
    role: UserRole,
    name: string,
    skills?: string[]
  ) => {
    try {
      setError(null);
      setLoading(true);
      
      const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);
      
      const userData: Omit<User, 'id'> = {
        email,
        role,
        name,
        createdAt: new Date(),
        updatedAt: new Date(),
        status: role === 'tutor' ? 'pending' : 'approved',
        ...(skills && skills.length > 0 ? { skills } : {}),
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      
      setUser({ id: firebaseUser.uid, ...userData } as User);
      localStorage.setItem('userId', firebaseUser.uid);
      return firebaseUser.uid;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during sign up');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      await fetchUser(firebaseUser.uid);
      return firebaseUser.uid;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during sign in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      await firebaseSignOut(auth);
      setUser(null);
      localStorage.removeItem('userId');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during sign out');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: ProfileUpdateData) => {
    try {
      if (!user?.id) throw new Error('User not authenticated');
      
      setLoading(true);
      
      const updates: Record<string, any> = {
        updatedAt: new Date(),
      };
      
      if (data.name) updates.name = data.name;
      if (data.skills) updates.skills = data.skills;
      
      await updateDoc(doc(db, 'users', user.id), updates);
      
      // Update local user state
      setUser(prev => prev ? { ...prev, ...updates } : null);
      
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      setLoading(true);
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send password reset email');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const confirmPasswordReseting = async (oobCode: string, newPassword: string) => {
    try {
      setError(null);
      setLoading(true);
      // Use Firebase's confirmPasswordReset function passing the auth instance
      await confirmPasswordReset(auth, oobCode, newPassword);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // For debugging
  useEffect(() => {
    console.log("Auth state updated:", { user, loading, error, initialized });
  }, [user, loading, error, initialized]);

  return {
    user,
    loading: loading || !initialized,
    error,
    signUp,
    signIn,
    signOut,
    updateProfile,
    resetPassword,
    confirmPasswordReseting,
  };
}