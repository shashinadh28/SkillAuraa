"use client";

import { useState, useEffect } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  confirmPasswordReset,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithPopup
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

  // New function for Google sign-up
  const signUpWithGoogle = async (role: UserRole, skills?: string[]) => {
    try {
      setError(null);
      setLoading(true);
      console.log('Starting Google sign-up with role:', role);

      // Basic Google provider with minimal configuration
      const googleProvider = new GoogleAuthProvider();
      
      // Direct sign-in approach with simpler error handling
      const result = await signInWithPopup(auth, googleProvider);
      const { user: firebaseUser } = result;
      
      if (!firebaseUser) {
        throw new Error('Failed to authenticate with Google');
      }
      
      console.log('Google auth successful, Firebase user:', firebaseUser.uid);
      
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        // User exists, fetch their data
        console.log('User exists in Firestore, retrieving data');
        const userData = userDoc.data();
        
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        return { 
          userId: firebaseUser.uid, 
          isNewUser: false,
          role: userData.role as UserRole  // Return the actual stored role
        };
      } else {
        // New user, create profile in Firestore
        console.log('New user, creating profile in Firestore with role:', role);
        
        // Build a simpler user object
        const userData: Omit<User, 'id'> = {
          email: firebaseUser.email || '',
          role,
          name: firebaseUser.displayName || 'User',
          createdAt: new Date(),
          updatedAt: new Date(),
          status: role === 'tutor' ? 'pending' : 'approved',
          ...(skills && skills.length > 0 ? { skills } : {}),
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
        
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        return { 
          userId: firebaseUser.uid, 
          isNewUser: true,
          role 
        };
      }
    } catch (err: any) {
      console.error('Google sign up error details:', err);
      
      // Simplified error handling with specific Firebase error codes
      if (err.code === 'auth/popup-closed-by-user') {
        setError('The Google sign-in popup was closed. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked by browser. Please allow popups for this website.');
      } else if (err.code === 'auth/account-exists-with-different-credential') {
        setError('An account already exists with the same email but different sign-in credentials.');
      } else {
        setError(err.message || 'An error occurred during Google sign up');
      }
      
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
    signUpWithGoogle,
    signIn,
    signOut,
    updateProfile,
    resetPassword,
    confirmPasswordReseting,
  };
}