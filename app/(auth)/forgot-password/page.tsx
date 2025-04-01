"use client";

import Link from 'next/link';
import { ForgotPasswordForm } from '@/components/forms/forgot-password-form';
import { PopupAd } from '@/components/PopupAd';

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <PopupAd />
      
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Reset your password
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Enter your email address and we'll send you a link to reset your password
          </p>
        </div>
        <div className="mt-8 bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <ForgotPasswordForm />
          <div className="mt-6">
            <div className="flex items-center justify-center">
              <div className="text-sm">
                <Link href="/login" className="font-medium text-primary hover:text-primary/80">
                  Return to login
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}