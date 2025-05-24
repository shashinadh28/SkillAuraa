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
  Quote,
  ChevronLeft,
  ChevronRight,
  Users,
} from "lucide-react";
import { Header } from "@/components/Header";
import Footer from "@/components/layouts/Footer";
import { PopupAd } from "@/components/PopupAd";
import Link from 'next/link';
import { useCourses } from '@/hooks/use-courses';
import { Course } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import styled from 'styled-components';
import CountUp from 'react-countup';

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
  image?: string;
}

const TestimonialCard = ({
  name,
  role,
  content,
  image = "https://i.pravatar.cc/150?img=1",
}: TestimonialCardProps) => (
  <motion.div
    className="bg-white p-8 rounded-2xl shadow-lg relative transform transition-all duration-300"
    whileHover={{ 
      y: -10, 
      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
    }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
  >
    {/* Quote icon */}
    <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white">
      <Quote className="w-4 h-4" />
    </div>
    
    {/* Profile image with border animation */}
    <motion.div 
      className="w-24 h-24 mx-auto mb-6 relative"
      whileHover={{ scale: 1.05 }}
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 animate-spin-slow" />
      <div className="absolute inset-[2px] rounded-full bg-white" />
      <img 
        src={image} 
        alt={name}
        className="w-full h-full rounded-full object-cover relative z-10 border-2 border-white"
      />
    </motion.div>
    
    {/* Content with animated underline */}
    <div className="text-center">
      <motion.p 
        className="text-gray-700 mb-6 relative"
        whileHover={{ scale: 1.02 }}
      >
        "{content}"
      </motion.p>
      
      <motion.div
        className="space-y-1"
        whileHover={{ y: -2 }}
      >
        <h4 className="font-bold text-lg text-gray-900">{name}</h4>
        <p className="text-sm text-gray-500">{role}</p>
      </motion.div>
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
    className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition-all duration-300"
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <div className="mb-6 text-primary-600 transform transition-all duration-300 hover:scale-110">
      {icon}
    </div>
    <h3 className="text-xl font-semibold mb-3 text-gray-900">{title}</h3>
    <p className="text-gray-600 leading-relaxed">{description}</p>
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
    className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 border border-white/20 hover:scale-105 hover:shadow-2xl group"
    whileHover={{ scale: 1.05 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
  >
    <div className="aspect-video relative bg-gray-200 overflow-hidden group">
      <img 
        src={image} 
        alt={title} 
        className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-110" 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
        <span className="bg-gradient-to-r from-primary-600 to-secondary-500 bg-clip-text text-transparent">${price}</span>
      </div>
    </div>
    <div className="p-6">
      <div className="flex items-center gap-1 mb-3">
        {[...Array(rating)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Star className="w-5 h-5 text-yellow-400 fill-current" />
          </motion.div>
        ))}
        <span className="text-sm text-gray-200 ml-2">({rating}.0)</span>
      </div>
      <motion.h3 
        className="font-bold text-xl mb-3 bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent hover:from-primary-600 hover:to-secondary-500 transition-all duration-300 line-clamp-2"
        whileHover={{ x: 5 }}
      >
        {title}
      </motion.h3>
      <p className="text-gray-200 mb-4 line-clamp-2 text-sm">{description}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-300">
        <Clock className="w-4 h-4" />
        <span>{duration}</span>
        </div>
        <motion.button
          className="text-primary-200 text-sm font-semibold hover:text-secondary-200 transition-colors flex items-center gap-1"
          whileHover={{ x: 5 }}
        >
          Learn More <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  </motion.div>
);

// Add these color constants at the top
const colors = {
  primary: {
    light: '#6366f1', // Indigo-500
    DEFAULT: '#4f46e5', // Indigo-600
    dark: '#4338ca', // Indigo-700
  },
  secondary: {
    light: '#f472b6', // Pink-400
    DEFAULT: '#ec4899', // Pink-500
    dark: '#db2777', // Pink-600
  },
  accent: {
    light: '#22d3ee', // Cyan-400
    DEFAULT: '#06b6d4', // Cyan-500
    dark: '#0891b2', // Cyan-600
  }
};

// Update the categories with better images and gradients
const categories = [
  {
    title: "Development",
    description: "Learn to code and build applications",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?q=80&w=2069&auto=format&fit=crop",
    count: 1200,
    gradient: "from-blue-500 to-indigo-500"
  },
  {
    title: "Business",
    description: "Grow your business skills",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015&auto=format&fit=crop",
    count: 800,
    gradient: "from-emerald-500 to-teal-500"
  },
  {
    title: "IT & Software",
    description: "Get certified in IT and Software",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2070&auto=format&fit=crop",
    count: 950,
    gradient: "from-purple-500 to-pink-500"
  },
  {
    title: "Design",
    description: "Create beautiful designs",
    image: "https://images.unsplash.com/photo-1545235617-9465d2a55698?q=80&w=2080&auto=format&fit=crop",
    count: 600,
    gradient: "from-orange-500 to-red-500"
  }
];

// Add this to your existing styles at the top
const styles = {
  gradientText: "text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500",
  // Add any other reusable styles here
};

// Add the styled component for the button
const StyledButtonWrapper = styled.div`
  .button {
    --bezier: cubic-bezier(0.22, 0.61, 0.36, 1);
    --edge-light: hsla(0, 0%, 50%, 0.8);
    --text-light: rgba(255, 255, 255, 0.4);
    --back-color: 240, 40%;

    &:hover {
      --edge-light: hsla(0, 0%, 50%, 1);
      text-shadow: 0px 0px 10px var(--text-light);
      box-shadow: inset 0.4px 1px 4px var(--edge-light),
        2px 4px 8px hsla(0, 0%, 0%, 0.295);
    }

    &:active {
      --text-light: rgba(255, 255, 255, 1);
      box-shadow: inset 0.4px 1px 8px var(--edge-light),
        0px 0px 8px hsla(var(--back-color), 50%, 0.6);
      text-shadow: 0px 0px 20px var(--text-light);
      color: hsla(0, 0%, 100%, 1);
      letter-spacing: 0.1em;
    }
  }
`;

export default function HomePage() {
  const { getAllCourses } = useCourses();
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Add scrollToSection function
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const courses = await getAllCourses();
        setFeaturedCourses(courses.slice(0, 8)); // Get first 8 courses
      } catch (error) {
        console.error('Error loading courses:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCourses();
  }, []);

  return (
    <div className="flex flex-col min-h-screen" style={scrollStyle}>
      {/* Using the reusable PopupAd component */}
      <PopupAd />

      <Header />

      {/* Hero Section - Add id for scroll targeting */}
      <section id="hero" className="pt-20 relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800">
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
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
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
                <ExploreButton />
                <WatchDemoButton />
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
      <section className="py-16 bg-gray-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-4xl font-bold text-white">
                <CountUp end={1000} duration={2} />k+
              </div>
              <p className="text-gray-300">Active Learners</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="text-4xl font-bold text-white">
                <CountUp end={500} duration={2} />+
              </div>
              <p className="text-gray-300">Expert Instructors</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="text-4xl font-bold text-white">
                <CountUp end={2000} duration={2} />+
              </div>
              <p className="text-gray-300">Online Courses</p>
            </motion.div>
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <div className="text-4xl font-bold text-white">
                <CountUp end={95} duration={2} />%
              </div>
              <p className="text-gray-300">Success Rate</p>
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
            {loading ? (
              [...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-lg" />
                  <CardHeader>
                    <div className="h-6 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2 mt-2" />
                  </CardHeader>
                </Card>
              ))
            ) : (
              featuredCourses.map((course) => (
                <Link key={course.id} href={`/courses/${course.id}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <div className="aspect-video relative bg-gray-100">
                      {/* Course thumbnail */}
                      {course.thumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="object-cover w-full h-full rounded-t-lg"
                        />
                      )}
                    </div>
                    <CardHeader>
                      <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {course.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Users className="h-4 w-4 mr-1" />
                        {course.enrolledStudents || 0} students
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-400 mr-1" />
                        <span>{course.rating || 0}</span>
                      </div>
                      <div className="font-bold">
                        ${course.price || 0}
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 relative">
            <motion.div
              className="absolute -top-10 left-1/2 transform -translate-x-1/2 w-20 h-20 opacity-10"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 0.1, scale: 1, rotate: 360 }}
              transition={{ duration: 1 }}
              viewport={{ once: true }}
            >
              <Quote className="w-full h-full text-primary-600" />
            </motion.div>
            
            <motion.h2 
              className="text-5xl font-bold mb-6 relative text-black"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span>
                What Our Students Say
              </span>
            </motion.h2>

            <motion.div 
              className="h-1 w-24 mx-auto rounded-full overflow-hidden mb-6"
              initial={{ width: 0 }}
              whileInView={{ width: 96 }}
              viewport={{ once: true }}
            >
              <div className="w-full h-full bg-gradient-to-r from-primary-600 via-secondary-500 to-accent-500 animate-gradient" />
            </motion.div>

            <motion.p 
              className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
            >
              Join <span className="font-semibold text-primary-600">thousands</span> of satisfied students who have{' '}
              <span className="relative">
                transformed
                <motion.span
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-secondary-500"
                  initial={{ width: 0 }}
                  whileInView={{ width: '100%' }}
                  viewport={{ once: true }}
                />
              </span>{' '}
              their careers with our platform
            </motion.p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <TestimonialCard
              name="Sarah Johnson"
              role="Full Stack Developer"
              content="The quality of instruction and the practical projects helped me land my dream job. The support from the community was incredible!"
              image="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1887&auto=format&fit=crop"
            />
            
            <TestimonialCard
              name="Michael Chen"
              role="UX Designer"
              content="The design courses here are top-notch. I've learned more in 3 months than I did in a year of self-study. Highly recommended!"
              image="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1887&auto=format&fit=crop"
            />
            
            <TestimonialCard
              name="Emily Rodriguez"
              role="Data Scientist"
              content="The machine learning courses are comprehensive and up-to-date. The hands-on projects really helped cement my understanding."
              image="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1888&auto=format&fit=crop"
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

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8">Top Categories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.title}
                href={`/courses?category=${category.title.toLowerCase()}`}
                className="group"
              >
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  className="relative rounded-xl overflow-hidden shadow-lg transition-all duration-300 hover:shadow-2xl"
                >
                  <div className="aspect-video relative">
                    <div className={`absolute inset-0 bg-gradient-to-br ${category.gradient} opacity-75 transition-opacity group-hover:opacity-90`} />
                    <img
                      src={category.image}
                      alt={category.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 p-8 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent">
                      <motion.h3 
                        className="text-3xl font-bold mb-3 text-white group-hover:transform group-hover:translate-x-2 transition-transform"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                      >
                        <span className="bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent">
                          {category.title}
                        </span>
                      </motion.h3>
                      <motion.p 
                        className="text-lg text-white/90 group-hover:transform group-hover:translate-x-2 transition-transform delay-75 mb-4"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        viewport={{ once: true }}
                      >
                        {category.description}
                      </motion.p>
                      <motion.div 
                        className="flex items-center gap-2 text-white/80 group-hover:transform group-hover:translate-x-2 transition-transform delay-100"
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        viewport={{ once: true }}
                      >
                        <Users className="w-5 h-5" />
                        <span className="text-sm font-medium">{category.count.toLocaleString()} courses</span>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Become Instructor Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Become an instructor</h2>
              <p className="text-lg text-gray-600 mb-6">
                Join our community of expert instructors. Share your knowledge and earn money while making a difference.
              </p>
              <Button size="lg" asChild>
                <Link href="/become-instructor">Start Teaching Today</Link>
              </Button>
            </div>
            <div className="relative">
              {/* Add instructor image here */}
              <img
                src="/images/employee.png"
                alt="Become an instructor"
                className="rounded-lg shadow-2xl w-full h-auto object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// Update Hero Section buttons
const ExploreButton = () => (
  <button 
    type="button" 
    className="flex justify-center gap-2 items-center shadow-xl text-lg bg-gray-50 backdrop-blur-md lg:font-semibold isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-full before:bg-blue-900 hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-6 py-3 overflow-hidden border-2 rounded-full group"
  >
    Start Learning
    <svg 
      className="w-8 h-8 justify-end group-hover:rotate-90 group-hover:bg-gray-50 group-hover:text-gray-50 text-gray-800 ease-linear duration-300 rounded-full border border-gray-700 group-hover:border-none p-2 rotate-45" 
      viewBox="0 0 16 19" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <path 
        d="M7 18C7 18.5523 7.44772 19 8 19C8.55228 19 9 18.5523 9 18H7ZM8.70711 0.292893C8.31658 -0.0976311 7.68342 -0.0976311 7.29289 0.292893L0.928932 6.65685C0.538408 7.04738 0.538408 7.68054 0.928932 8.07107C1.31946 8.46159 1.95262 8.46159 2.34315 8.07107L8 2.41421L13.6569 8.07107C14.0474 8.46159 14.6805 8.46159 15.0711 8.07107C15.4616 7.68054 15.4616 7.04738 15.0711 6.65685L8.70711 0.292893ZM9 18L9 1H7L7 18H9Z" 
        className="transition-colors duration-300 fill-gray-800 group-hover:fill-gray-50" 
      />
    </svg>
  </button>
);

const WatchDemoButton = () => (
  <button 
    type="button"
    className="button flex items-center gap-2 px-6 py-3 rounded-lg font-semibold relative overflow-hidden bg-gradient-to-r from-[hsla(240,40%,50%,1)] to-[hsla(240,40%,50%,0.6)] text-white shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-100"
    style={{
      '--bezier': 'cubic-bezier(0.22, 0.61, 0.36, 1)',
      '--edge-light': 'hsla(0, 0%, 50%, 0.8)',
      '--text-light': 'rgba(255, 255, 255, 0.4)',
      '--back-color': '240, 40%',
    } as React.CSSProperties}
  >
    <Play className="w-5 h-5" />
    Watch Demo
  </button>
);