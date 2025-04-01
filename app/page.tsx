"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Play,
  Star,
  Brain,
  Target,
  Clock,
  Globe,
} from "lucide-react";
import { Header } from "@/components/layouts/Header";
import Footer from "@/components/layouts/Footer";
import { PopupAd } from "@/components/PopupAd";

// Add a style block for smooth scrolling
const scrollStyle = {
  scrollBehavior: 'smooth' as const,
  scrollPaddingTop: '80px'
};

interface CountUpAnimationProps {
  target: number;
  duration?: number;
}

const CountUpAnimation = ({
  target,
  duration = 2000,
}: CountUpAnimationProps) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = (currentTime - startTime) / duration;

      if (progress < 1) {
        setCount(Math.floor(target * progress));
        requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    requestAnimationFrame(animate);
  }, [target, duration]);

  return <span>{count}</span>;
};

interface TestimonialCardProps {
  name: string;
  role: string;
  content: string;
  rating: number;
}

const TestimonialCard = ({
  name,
  role,
  content,
  rating,
}: TestimonialCardProps) => (
  <motion.div
    className="bg-white p-6 rounded-lg shadow-lg"
    whileHover={{ y: -5 }}
    transition={{ duration: 0.2 }}
  >
    <div className="flex items-center gap-2 mb-4">
      {[...Array(rating)].map((_, i) => (
        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
      ))}
    </div>
    <p className="text-gray-600 mb-4">{content}</p>
    <div>
      <p className="font-semibold">{name}</p>
      <p className="text-sm text-gray-500">{role}</p>
    </div>
  </motion.div>
);

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const FeatureCard = ({ icon, title, description }: FeatureCardProps) => (
  <motion.div
    className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl transition-shadow"
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="mb-4 text-primary">{icon}</div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </motion.div>
);

interface CourseCardProps {
  title: string;
  description: string;
  duration: string;
  image: string;
  price: number;
  rating: number;
}

const CourseCard = ({
  title,
  description,
  duration,
  image,
  price,
  rating,
}: CourseCardProps) => (
  <motion.div
    className="bg-white rounded-lg shadow-md overflow-hidden"
    whileHover={{ y: -5 }}
    transition={{ duration: 0.2 }}
  >
    <div className="aspect-video relative bg-gray-100">
      <img src={image} alt={title} className="w-full h-full object-cover" />
      <div className="absolute top-2 right-2 bg-white px-3 py-1 rounded-full text-sm font-semibold">
        ${price}
      </div>
    </div>
    <div className="p-6">
      <div className="flex items-center gap-2 mb-2">
        {[...Array(rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
        ))}
      </div>
      <h3 className="font-bold text-xl mb-2">{title}</h3>
      <p className="text-gray-600 mb-4">{description}</p>
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Clock className="w-4 h-4" />
        <span>{duration}</span>
      </div>
    </div>
  </motion.div>
);

export default function Home() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Set timeout for making content visible after 500ms
    const timeout = setTimeout(() => setIsVisible(true), 500);
    
    // Enable smooth scrolling
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Clean up when component unmounts
    return () => {
      clearTimeout(timeout);
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  // Function to scroll to a section
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col min-h-screen" style={scrollStyle}>
      {/* Using the reusable PopupAd component */}
      <PopupAd />

      <Header />

      {/* Hero Section - Add id for scroll targeting */}
      <section id="hero" className="pt-20 bg-gradient-to-r from-primary to-primary/80 text-white relative overflow-hidden">
      <motion.div
          className="absolute inset-0 opacity-20"
          animate={{
            backgroundPosition: ["0% 0%", "100% 100%"],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
          }}
          style={{
            backgroundImage:
              'url("https://images.pexels.com/photos/1148820/pexels-photo-1148820.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2")',
            backgroundSize: "cover",
          }}
        />
        <div className="container mx-auto px-4 py-24 relative">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            <motion.div
              className="lg:w-1/2 space-y-6"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Unlock Your Potential with Expert-Led Learning
              </h1>
              <p className="text-xl opacity-90">
                Join millions of learners worldwide and transform your career
                with our cutting-edge online courses.
              </p>
              <div className="flex gap-4">
                <motion.button
                  className="bg-white text-primary px-8 py-4 rounded-lg font-semibold flex items-center gap-2 hover:bg-gray-100 transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Start Learning <ArrowRight className="w-5 h-5" />
                </motion.button>
                <motion.button
                  className="bg-transparent border-2 border-white px-8 py-4 rounded-lg font-semibold hover:bg-white/10 transition-colors flex items-center gap-2"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Watch Demo <Play className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
            <motion.div
              className="lg:w-1/2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1471&q=80"
                alt="Students learning"
                className="rounded-lg shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
        
        {/* Add scroll down button if needed */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <button 
            onClick={() => scrollToSection('features')}
            className="flex flex-col items-center text-white hover:text-white/80 transition-colors"
            aria-label="Scroll to features"
          >
            <span className="text-sm mb-2">Explore More</span>
            <motion.div
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <ArrowRight className="w-5 h-5 transform rotate-90" />
            </motion.div>
          </button>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-4xl font-bold text-primary">
                <CountUpAnimation target={1000} />
                k+
              </div>
              <p className="text-gray-600">Active Learners</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-4xl font-bold text-primary">
                <CountUpAnimation target={500} />+
              </div>
              <p className="text-gray-600">Expert Instructors</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="text-4xl font-bold text-primary">
                <CountUpAnimation target={2000} />+
              </div>
              <p className="text-gray-600">Online Courses</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <div className="text-4xl font-bold text-primary">
                <CountUpAnimation target={95} />%
              </div>
              <p className="text-gray-600">Success Rate</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-4xl font-bold mb-4">Why Choose Our Platform</h2>
            <p className="text-xl text-gray-600">
              Discover the features that make our platform unique
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Brain className="w-12 h-12" />}
              title="Personalized Learning"
              description="AI-powered learning paths tailored to your goals and skill level."
            />
            <FeatureCard
              icon={<Globe className="w-12 h-12" />}
              title="Learn Anywhere"
              description="Access courses on any device, anytime, anywhere in the world."
            />
            <FeatureCard
              icon={<Target className="w-12 h-12" />}
              title="Industry-Relevant"
              description="Curriculum designed with input from industry leaders and experts."
            />
          </div>
        </div>
      </section>

      {/* Popular Courses */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <motion.h2
              className="text-4xl font-bold"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              Most Popular Courses
            </motion.h2>
            <motion.button
              className="text-primary font-semibold flex items-center gap-2 hover:underline"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              whileHover={{ x: 5 }}
            >
              Browse All Courses <ArrowRight className="w-5 h-5" />
            </motion.button>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <CourseCard
              title="Web Development Bootcamp"
              description="Master full-stack web development from scratch"
              duration="12 weeks"
              price={199}
              rating={5}
              image={
                "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1471&q=80"
              }
            />
            <CourseCard
              title="Data Science Fundamentals"
              description="Learn Python, Statistics, and Machine Learning"
              duration="10 weeks"
              price={249}
              rating={4}
              image={
                "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1471&q=80"
              }
            />
            <CourseCard
              title="UX/UI Design Essentials"
              description="Create beautiful and functional user interfaces"
              duration="8 weeks"
              price={179}
              rating={5}
              image={
                "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1471&q=80"
              }
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-4xl font-bold mb-4">What Our Students Say</h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied learners worldwide
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            <TestimonialCard
              name="Sarah Johnson"
              role="Software Developer"
              content="The web development course completely transformed my career. I went from knowing nothing about coding to landing my dream job in just 6 months."
              rating={5}
            />
            <TestimonialCard
              name="Michael Chen"
              role="Data Analyst"
              content="The data science course provided me with practical skills that I use every day in my work. The instructors were exceptional and supportive."
              rating={5}
            />
            <TestimonialCard
              name="Emma Williams"
              role="UX Designer"
              content="I loved how the design course combined theory with practical projects. It helped me build a strong portfolio that impressed employers."
              rating={4}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center max-w-3xl mx-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-bold mb-6">
              Ready to Start Your Learning Journey?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join our community of learners and take the first step towards
              your goals today.
            </p>
            <motion.button
              className="bg-white text-primary px-8 py-4 rounded-lg font-semibold inline-flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started Now <ArrowRight className="w-5 h-5" />
            </motion.button>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}