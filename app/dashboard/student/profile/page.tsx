"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { EditProfileForm } from '@/components/forms/edit-profile-form';
import { Skeleton } from '@/components/ui/skeleton';
import { User } from '@/types/user';

export default function StudentProfilePage() {
  const { user, loading } = useAuth();
  const [debug, setDebug] = useState<{ loading: boolean; user: User | null }>({
    loading: true,
    user: null
  });
  
  // Add debugging useEffect
  useEffect(() => {
    console.log("Auth state:", { loading, user });
    setDebug({ loading, user });
  }, [loading, user]);

  // Force render after a timeout to handle potential infinite loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (loading) {
        console.log("Forcing render after timeout");
        setDebug(prev => ({ ...prev, loading: false }));
      }
    }, 5000); // 5 second timeout
    
    return () => clearTimeout(timeout);
  }, [loading]);
  
  // Use the debug state instead of direct loading state
  if (debug.loading && !debug.user) {
    return (
      <div className="p-6 space-y-6">
        <p className="text-sm text-muted-foreground mb-4">Loading profile information...</p>
        <Skeleton className="h-8 w-[250px]" />
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-[200px]" />
            <Skeleton className="h-4 w-[300px]" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-bold">Your Profile</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Edit Profile Information</CardTitle>
          <CardDescription>
            Update your personal information and learning preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user ? (
            <EditProfileForm />
          ) : (
            <div className="text-center p-4">
              <p className="text-muted-foreground">
                Unable to load profile information. Please try refreshing the page.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}