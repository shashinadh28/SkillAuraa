"use client";

import Link from 'next/link';
import { LoginForm } from '@/components/forms/login-form';

import { BookOpen, Users, Sparkles, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex">
      
      {/* Left Side - Branding and Features */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/95 to-blue-700 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-center px-8 xl:px-12 py-20 text-white">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-3 mb-6 lg:mb-8">
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <BookOpen className="w-5 h-5 lg:w-6 lg:h-6" />
              </div>
              <div>
                <h1 className="text-xl lg:text-2xl font-bold">SkillAura</h1>
                <p className="text-white/80 text-xs lg:text-sm">Learn without limits</p>
              </div>
            </div>
            
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 lg:mb-6 leading-tight">
              Welcome back to your
              <span className="block bg-gradient-to-r from-orange-300 to-yellow-300 bg-clip-text text-transparent">
                learning journey
              </span>
            </h2>
            
            <p className="text-lg lg:text-xl text-white/90 mb-8 lg:mb-12 leading-relaxed">
              Continue exploring thousands of courses from expert instructors around the world.
            </p>
            
            <div className="space-y-4 lg:space-y-6">
              <div className="flex items-center space-x-3 lg:space-x-4">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Users className="w-4 h-4 lg:w-5 lg:h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm lg:text-base">45M+ students</h3>
                  <p className="text-white/80 text-xs lg:text-sm">Learning with us globally</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 lg:space-x-4">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-4 h-4 lg:w-5 lg:h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm lg:text-base">190,000+ courses</h3>
                  <p className="text-white/80 text-xs lg:text-sm">Choose from our vast library</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 lg:space-x-4">
                <div className="w-8 h-8 lg:w-10 lg:h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Shield className="w-4 h-4 lg:w-5 lg:h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm lg:text-base">Lifetime access</h3>
                  <p className="text-white/80 text-xs lg:text-sm">Learn at your own pace</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-6 sm:mb-8">
            <div className="lg:hidden flex items-center justify-center space-x-3 mb-4 sm:mb-6">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-foreground">SkillAura</h1>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              Welcome back
            </h2>
            <p className="text-muted-foreground text-sm sm:text-base">
              Continue your learning journey
            </p>
          </div>
          
          <div className="bg-card border border-border/50 rounded-xl sm:rounded-2xl shadow-xl p-6 sm:p-8">
            <LoginForm />
            
            <div className="mt-4 sm:mt-6 text-center">
              <p className="text-xs sm:text-sm text-muted-foreground">
                New to SkillAura?{' '}
                <Link 
                  href="/register" 
                  className="font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  Sign up for free
                </Link>
              </p>
            </div>
            
            <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border/50">
              <p className="text-xs text-center text-muted-foreground leading-relaxed">
                By signing in, you agree to our{' '}
                <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}