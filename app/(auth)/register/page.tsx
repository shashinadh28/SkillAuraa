"use client";

import Link from 'next/link';
import { RegisterForm } from '@/components/forms/register-form';
import { PopupAd } from '@/components/PopupAd';
import { BookOpen, Award, TrendingUp, Globe } from 'lucide-react';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-100 flex">
      <PopupAd />
      
      {/* Left Side - Branding and Benefits */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-600/95 to-pink-600 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-transparent" />
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-pink-400/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-center px-12 py-20 text-white">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">MoonGlade</h1>
                <p className="text-white/80 text-sm">Learn without limits</p>
              </div>
            </div>
            
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Start your
              <span className="block bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                learning adventure
              </span>
            </h2>
            
            <p className="text-xl text-white/90 mb-12 leading-relaxed">
              Join millions of learners and transform your career with our world-class courses.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Expert instructors</h3>
                  <p className="text-white/80 text-sm">Learn from industry professionals</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Career growth</h3>
                  <p className="text-white/80 text-sm">Build skills that matter</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold">Global community</h3>
                  <p className="text-white/80 text-sm">Connect with learners worldwide</p>
                </div>
              </div>
            </div>
            
            <div className="mt-12 p-6 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
              <p className="text-white/90 italic text-center">
                "MoonGlade transformed my career. The courses are practical and taught by amazing instructors!"
              </p>
              <p className="text-white/70 text-sm text-center mt-2">- Sarah K., Software Developer</p>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Right Side - Register Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-8">
            <div className="lg:hidden flex items-center justify-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">MoonGlade</h1>
            </div>
            
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Create your account
            </h2>
            <p className="text-muted-foreground">
              Start learning today - it's free!
            </p>
          </div>
          
          <div className="bg-card border border-border/50 rounded-2xl shadow-xl p-8">
            <RegisterForm />
            
            <div className="mt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link 
                  href="/login" 
                  className="font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  Sign in
                </Link>
              </p>
            </div>
            
            <div className="mt-8 pt-6 border-t border-border/50">
              <p className="text-xs text-center text-muted-foreground">
                By signing up, you agree to our{' '}
                <Link href="/terms" className="text-primary hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
              </p>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Award className="w-4 h-4" />
                <span>30-day guarantee</span>
              </div>
              <div className="flex items-center space-x-1">
                <Globe className="w-4 h-4" />
                <span>180+ countries</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}