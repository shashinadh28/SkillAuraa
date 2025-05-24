"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

const adminLoginSchema = z.object({
  name: z.string().min(1, 'Admin name is required'),
  password: z.string().min(1, 'Password is required'),
});

type AdminLoginForm = z.infer<typeof adminLoginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AdminLoginForm>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      name: '',
      password: '',
    },
  });

  const onSubmit = async (data: AdminLoginForm) => {
    try {
      setIsLoading(true);
      
      // Query Firestore for a user with matching name and role=admin
      const usersRef = collection(db, 'users');
      const q = query(
        usersRef, 
        where('name', '==', data.name),
        where('role', '==', 'admin')
      );
      
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast.error('Admin not found');
        return;
      }
      
      // Check if any of the matching admins has the correct password
      let authenticated = false;
      let userId = '';
      let userData = null;
      
      querySnapshot.forEach((doc) => {
        const user = doc.data();
        if (user.password === data.password) {
          authenticated = true;
          userId = doc.id;
          let userData: null = null;

        }
      });
      
      if (!authenticated) {
        toast.error('Invalid credentials');
        return;
      }
      
      // Store the admin user ID in localStorage for session persistence
      localStorage.setItem('userId', userId);
      
      // Also store role in localStorage to help with redirects
      localStorage.setItem('userRole', 'admin');
      
      // Set a cookie for middleware protection
      document.cookie = `user_role=admin; path=/;`;
      document.cookie = `auth_token=true; path=/;`;
      
      // Add a small delay to ensure storage is updated
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success('Login successful!');
      router.push('/dashboard/admin');
    } catch (error) {
      console.error('Admin login error:', error);
      toast.error('Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-primary/5 to-primary/10 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Admin Login
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Access the admin dashboard
          </p>
        </div>
        <div className="mt-8 bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Name</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Enter admin name"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}