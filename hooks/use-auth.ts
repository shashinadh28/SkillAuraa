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
  phone?: string;
  dateOfBirth?: Date;
  country?: string;
  city?: string;
  bio?: string;
  website?: string;
  linkedIn?: string;
  twitter?: string;
  github?: string;
  education?: string;
  experience?: string;
  interests?: string[];
  preferredLanguage?: string;
  timezone?: string;
  skills?: string[];
  profilePhoto?: string;
  profileCompleted?: boolean;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(false);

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
    if (fetchingUser) {
      console.log("Already fetching user, skipping...");
      return;
    }
    
    // Don't fetch if we already have this user
    if (user && user.id === userId && !loading) {
      console.log("User already loaded, skipping fetch");
      return;
    }
    
    // Handle hardcoded admin user
    if (userId === 'admin-hardcoded') {
      const adminUser: User = {
        id: 'admin-hardcoded',
        email: 'admin@elearning.com',
        name: 'Admin Shiva',
        role: 'admin',
        createdAt: new Date(),
        updatedAt: new Date(),
        status: 'approved'
      };
      
      setUser(adminUser);
      localStorage.setItem('userId', 'admin-hardcoded');
      
      // Set authentication cookies
      document.cookie = `user_role=admin; path=/;`;
      document.cookie = `auth_token=true; path=/;`;
      
      return;
    }
    
    setFetchingUser(true);
    try {
      console.log("Fetching user data for:", userId);
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        console.log("User document found");
        const userData = userDoc.data();
        setUser({ id: userId, ...userData } as User);
        localStorage.setItem('userId', userId);
        
        // Set authentication cookies when user is fetched
        document.cookie = `user_role=${userData.role}; path=/;`;
        document.cookie = `auth_token=true; path=/;`;

        // If user is a tutor or admin, try to set Firebase Auth custom claims
        if ((userData.role === 'tutor' || userData.role === 'admin') && userData.status === 'approved') {
          try {
            console.log('Setting custom claims for tutor/admin user...');
            const response = await fetch('/api/auth/set-tutor-claims', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                uid: userId,
                role: userData.role,
              }),
            });

            if (response.ok) {
              const result = await response.json();
              console.log('Custom claims set successfully:', result.claims);
            } else {
              console.warn('Failed to set custom claims:', await response.text());
            }
          } catch (claimsError) {
            console.warn('Error setting custom claims:', claimsError);
            // Don't throw error here, as the user can still use the app
          }
        }
      } else {
        console.log("User document not found");
        setUser(null);
        localStorage.removeItem('userId');
        
        // Clear cookies if user not found
        document.cookie = 'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
        document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
      setError('Error fetching user data');
    } finally {
      setLoading(false);
      setFetchingUser(false);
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
        profileCompleted: false, // New users need to complete their profile
        registrationSource: 'email',
        ...(skills && skills.length > 0 ? { skills } : {}),
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      
      setUser({ id: firebaseUser.uid, ...userData } as User);
      localStorage.setItem('userId', firebaseUser.uid);
      
      // Set authentication cookies
      document.cookie = `user_role=${role}; path=/;`;
      document.cookie = `auth_token=true; path=/;`;
      
      return firebaseUser.uid;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during sign up');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signUpWithGoogle = async (role: UserRole, skills?: string[]) => {
    try {
      setError(null);
      setLoading(true);
      console.log('Starting Google sign-up with role:', role);

      const googleProvider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, googleProvider);
      const { user: firebaseUser } = result;
      
      if (!firebaseUser) {
        throw new Error('Failed to authenticate with Google');
      }
      
      console.log('Google auth successful, Firebase user:', firebaseUser.uid);
      
      // Check if user already exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        // User exists, check if they're trying to change their role
        const userData = userDoc.data();
        console.log('Existing user data:', userData);
        
        if (userData.role !== role) {
          // User is trying to change their role, update it
          await updateDoc(doc(db, 'users', firebaseUser.uid), {
            role,
            status: role === 'tutor' ? 'pending' : 'approved',
            updatedAt: new Date(),
            ...(role === 'tutor' && skills ? { skills } : {}),
          });
          
          const updatedUser = { id: firebaseUser.uid, ...userData, role, status: role === 'tutor' ? 'pending' : 'approved' } as User;
          setUser(updatedUser);
          localStorage.setItem('userId', firebaseUser.uid);
          
          // Set authentication cookies
          document.cookie = `user_role=${role}; path=/;`;
          document.cookie = `auth_token=true; path=/;`;
          
          return { 
            userId: firebaseUser.uid, 
            isNewUser: false,
            role,
            status: role === 'tutor' ? 'pending' : 'approved'
          };
        }
        
        // Role hasn't changed, return existing data
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        // Set authentication cookies
        document.cookie = `user_role=${userData.role}; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
        
        return { 
          userId: firebaseUser.uid, 
          isNewUser: false,
          role: userData.role as UserRole,
          status: userData.status
        };
      } else {
        // New user, create profile in Firestore
        console.log('New user, creating profile in Firestore with role:', role);
        
        const userData: Omit<User, 'id'> = {
          email: firebaseUser.email || '',
          role,
          name: firebaseUser.displayName || 'User',
          createdAt: new Date(),
          updatedAt: new Date(),
          status: role === 'tutor' ? 'pending' : 'approved',
          profileCompleted: false, // New users need to complete their profile
          ...(role === 'tutor' && skills ? { skills } : {}),
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
        
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        // Set authentication cookies
        document.cookie = `user_role=${role}; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
        
        return { 
          userId: firebaseUser.uid, 
          isNewUser: true,
          role,
          status: userData.status
        };
      }
    } catch (err: any) {
      console.error('Google sign up error details:', err);
      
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
      
      // Check for hardcoded admin credentials
      if (email === 'adminshiva' && password === '123456789') {
        // Create admin user object
        const adminUser: User = {
          id: 'admin-hardcoded',
          email: 'admin@elearning.com',
          name: 'Admin Shiva',
          role: 'admin',
          createdAt: new Date(),
          updatedAt: new Date(),
          status: 'approved'
        };
        
        setUser(adminUser);
        localStorage.setItem('userId', 'admin-hardcoded');
        
        // Set authentication cookies
        document.cookie = `user_role=admin; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
        
        return 'admin-hardcoded';
      }
      
      const { user: firebaseUser } = await signInWithEmailAndPassword(auth, email, password);
      await fetchUser(firebaseUser.uid);
      
      // Set authentication cookies after successful sign in
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        document.cookie = `user_role=${userData.role}; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
      }
      
      return firebaseUser.uid;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during sign in');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setError(null);
      setLoading(true);
      console.log('Starting Google sign-in');

      const googleProvider = new GoogleAuthProvider();
      
      // Add custom parameters to prevent COOP issues
      googleProvider.addScope('email');
      googleProvider.addScope('profile');
      googleProvider.setCustomParameters({
        prompt: 'select_account'
      });
      
      const result = await signInWithPopup(auth, googleProvider);
      const { user: firebaseUser } = result;
      
      if (!firebaseUser) {
        throw new Error('Failed to authenticate with Google');
      }
      
      console.log('Google auth successful, Firebase user:', firebaseUser.uid);
      
      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        console.log('Existing user data:', userData);
        
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        // Set authentication cookies
        document.cookie = `user_role=${userData.role}; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
        
        return { 
          userId: firebaseUser.uid,
          role: userData.role as UserRole,
          status: userData.status
        };
      } else {
        // User doesn't exist in Firestore, create a new student account
        console.log('New user, creating student profile in Firestore');
        
        const userData: Omit<User, 'id'> = {
          email: firebaseUser.email || '',
          role: 'student',
          name: firebaseUser.displayName || 'User',
          createdAt: new Date(),
          updatedAt: new Date(),
          status: 'approved'
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
        
        setUser({ id: firebaseUser.uid, ...userData } as User);
        localStorage.setItem('userId', firebaseUser.uid);
        
        // Set authentication cookies
        document.cookie = `user_role=student; path=/;`;
        document.cookie = `auth_token=true; path=/;`;
        
        return { 
          userId: firebaseUser.uid,
          role: 'student',
          status: 'approved'
        };
      }
    } catch (err: any) {
      console.error('Google sign in error details:', err);
      
      if (err.code === 'auth/popup-closed-by-user') {
        setError('The Google sign-in popup was closed. Please try again.');
      } else if (err.code === 'auth/popup-blocked') {
        setError('Popup blocked by browser. Please allow popups for this website.');
      } else if (err.code === 'auth/account-exists-with-different-credential') {
        setError('An account already exists with the same email but different sign-in credentials.');
      } else {
        setError(err.message || 'An error occurred during Google sign in');
      }
      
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
      
      // Clear authentication cookies
      document.cookie = 'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
      document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT;';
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
      
      // Add all profile fields to updates if they exist
      if (data.name !== undefined) updates.name = data.name;
      if (data.phone !== undefined) updates.phone = data.phone;
      if (data.dateOfBirth !== undefined) updates.dateOfBirth = data.dateOfBirth;
      if (data.country !== undefined) updates.country = data.country;
      if (data.city !== undefined) updates.city = data.city;
      if (data.bio !== undefined) updates.bio = data.bio;
      if (data.website !== undefined) updates.website = data.website;
      if (data.linkedIn !== undefined) updates.linkedIn = data.linkedIn;
      if (data.twitter !== undefined) updates.twitter = data.twitter;
      if (data.github !== undefined) updates.github = data.github;
      if (data.education !== undefined) updates.education = data.education;
      if (data.experience !== undefined) updates.experience = data.experience;
      if (data.interests !== undefined) updates.interests = data.interests;
      if (data.preferredLanguage !== undefined) updates.preferredLanguage = data.preferredLanguage;
      if (data.timezone !== undefined) updates.timezone = data.timezone;
      if (data.skills !== undefined) updates.skills = data.skills;
      if (data.profilePhoto !== undefined) updates.profilePhoto = data.profilePhoto;
      if (data.profileCompleted !== undefined) updates.profileCompleted = data.profileCompleted;
      
      console.log('Updating user profile with:', updates);
      
      await updateDoc(doc(db, 'users', user.id), updates);
      
      // Update local user state
      setUser(prev => prev ? { ...prev, ...updates } : null);
      
      return true;
    } catch (err) {
      console.error('Profile update error:', err);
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
    signInWithGoogle,
    signOut,
    updateProfile,
    resetPassword,
    confirmPasswordReseting,
  };
}