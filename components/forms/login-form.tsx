"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import Link from 'next/link';
import { FcGoogle } from 'react-icons/fc';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const { signIn, user, signUpWithGoogle } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      setIsLoading(true);
      // Sign in and get the user data directly from the auth hook
      await signIn(data.email, data.password);
      
      toast.success('Login successful!');

      // The user object will be updated by the auth hook after sign-in
      // Redirect based on user role from the auth hook
      if (user?.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (user?.role === 'tutor') {
        router.push('/dashboard/tutor');
      } else {
        router.push('/dashboard/student');
      }
      
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google sign-in
  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      
      // Simple success indicator for better debugging
      toast.loading('Connecting to Google...', { id: 'google-auth' });
      
      // We'll default to student role for Google sign-in from login page
      const result = await signUpWithGoogle('student');
      
      // Immediately dismiss the loading toast
      toast.dismiss('google-auth');
      
      // Show success and redirect
      toast.success('Authentication successful!');
      
      // Redirect to appropriate dashboard
      if (result.role === 'admin') {
        router.push('/dashboard/admin');
      } else if (result.role === 'tutor') {
        router.push('/dashboard/tutor');
      } else {
        router.push('/dashboard/student');
      }
      
    } catch (error) {
      // Dismiss loading toast if there was an error
      toast.dismiss('google-auth');
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Google sign-in error:', errorMessage);
      
      // Show a basic error message without complex conditions
      toast.error('Google sign-in failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="john@example.com" {...field} />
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
                <Input type="password" {...field} />
              </FormControl>
              <FormMessage />
              <div className="text-right text-xs mt-1">
                <Link href="/forgot-password" className="text-primary hover:text-primary/80">
                  Forgot password?
                </Link>
              </div>
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </Button>
        
        <div className="relative mt-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">Or continue with</span>
          </div>
        </div>
        
        <Button 
          type="button" 
          variant="outline" 
          onClick={handleGoogleSignIn}
          className="w-full flex items-center justify-center gap-2"
          disabled={isLoading}
        >
          <FcGoogle className="h-5 w-5" />
          <span>Google</span>
        </Button>
      </form>
    </Form>
  );
}