"use client";
import React, { useState, useEffect, useReducer, useContext, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Brain,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code,
  Globe,
  Paintbrush,
  Play,
  Quote,
  Server,
  Star,
  Target,
  Users,
  BookOpen,
  Award,
  TrendingUp,
  Zap,
  CheckCircle,
  PlayCircle,
  Video,
  Download,
  Shield,
  Smartphone,
  Monitor,
  Headphones,
  Coffee,
  Briefcase,
  GraduationCap,
  Heart,
  Eye,
  Calendar,
  MapPin,
  Search
} from "lucide-react";
import { Header } from "@/components/Header";
import Footer from "@/components/layouts/Footer";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCourses } from '@/hooks/use-courses';
import { Course } from '@/types/course';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import styled from 'styled-components';
import CountUp from 'react-countup';

// Add a style block for smooth scrolling
const scrollStyle = {
  scrollBehavior: 'smooth' as const,
  scrollPaddingTop: '80px'
};

// Modern Stats Counter with enhanced animations
const StatsCounter = ({ number, suffix = "", prefix = "" }: { number: number, suffix?: string, prefix?: string }) => {
  const [isVisible, setIsVisible] = useState(false);
  const counterRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (counterRef.current) {
      observer.observe(counterRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={counterRef} className="text-center">
      <div className="text-4xl md:text-5xl font-black text-primary mb-2">
        {prefix}
        {isVisible ? (
          <CountUp
            end={number}
            duration={2.5}
            separator=","
            preserveValue
          />
        ) : (
          0
        )}
        {suffix}
      </div>
    </div>
  );
};

// Enhanced Testimonial Card
interface TestimonialCardProps {
  name: string;
  role: string;
  company?: string;
  content: string;
  image?: string;
  rating: number;
}

const TestimonialCard = ({
  name,
  role,
  company,
  content,
  image = "https://i.pravatar.cc/150?img=1",
  rating
}: TestimonialCardProps) => (
  <motion.div
    className="bg-white border border-border/30 rounded-xl p-8 h-full shadow-sm hover:shadow-lg transition-all duration-300 group"
    whileHover={{ y: -8, scale: 1.02 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    {/* Rating Stars */}
    <div className="flex items-center space-x-1 mb-6">
      {[...Array(5)].map((_, i) => (
        <Star 
          key={i} 
          className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'} transition-colors duration-300`}
        />
      ))}
    </div>
    
    {/* Quote */}
    <blockquote className="text-lg text-foreground/80 mb-6 leading-relaxed italic">
        "{content}"
    </blockquote>
    
    {/* Profile */}
    <div className="flex items-center space-x-4">
      <Avatar className="h-14 w-14 border-2 border-border/30 group-hover:border-primary/50 transition-colors duration-300">
        <AvatarImage src={image} alt={name} />
        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
          {name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div>
        <h4 className="font-bold text-lg text-foreground">{name}</h4>
        <p className="text-muted-foreground font-medium">{role}</p>
        {company && (
          <p className="text-sm text-primary font-medium">{company}</p>
        )}
      </div>
    </div>
  </motion.div>
);

// Enhanced Feature Card
interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  color?: string;
}

const FeatureCard = ({ icon, title, description, color = "primary" }: FeatureCardProps) => (
  <motion.div
    className="bg-white border border-border/30 rounded-xl p-8 text-center h-full group cursor-pointer shadow-sm hover:shadow-lg transition-all duration-300"
    whileHover={{ scale: 1.03, y: -8 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
  >
    <motion.div 
      className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300"
      whileHover={{ rotate: 10, scale: 1.1 }}
    >
        {icon}
      </motion.div>
    <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-primary transition-colors duration-300">{title}</h3>
    <p className="text-muted-foreground leading-relaxed">{description}</p>
  </motion.div>
);

// Enhanced Course Card
interface CourseCardProps {
  title: string;
  description: string;
  duration: string;
  image: string;
  price: number;
  originalPrice?: number;
  rating: number;
  students?: number;
  bestseller?: boolean;
  instructor: string;
  instructorImage?: string;
  level: string;
  lastUpdated?: string;
}

const CourseCard = ({
  title,
  description,
  duration,
  image,
  price,
  originalPrice,
  rating,
  students = 0,
  bestseller,
  instructor,
  instructorImage,
  level,
  lastUpdated
}: CourseCardProps) => (
  <motion.div
    className="bg-white border border-border/30 rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:shadow-xl hover:border-border hover:-translate-y-2 cursor-pointer group"
    whileHover={{ y: -8, scale: 1.02 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    {/* Image Container */}
    <div className="relative overflow-hidden">
      <img 
        src={image} 
        alt={title} 
        className="aspect-video w-full object-cover transition-all duration-500 group-hover:scale-110"
        onError={(e) => {
          e.currentTarget.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop";
        }}
      />
      {bestseller && (
        <Badge className="bg-secondary text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm absolute top-3 left-3">
          Bestseller
        </Badge>
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          whileHover={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <PlayCircle className="w-16 h-16 text-white" />
        </motion.div>
      </div>
    </div>

    {/* Content */}
    <div className="p-6 space-y-4">
      <div className="flex items-start justify-between mb-3">
        <Badge variant="outline" className="text-xs capitalize bg-primary/10 text-primary border-primary/20 font-medium">
          {level}
        </Badge>
        <Heart className="w-5 h-5 text-muted-foreground hover:text-red-500 cursor-pointer transition-colors duration-300" />
      </div>
      
      <h3 className="font-bold text-lg text-foreground transition-colors duration-200 line-clamp-2 group-hover:text-primary mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 leading-relaxed">{description}</p>
      
      {/* Instructor */}
      <div className="flex items-center space-x-2 mb-4">
        <Avatar className="h-7 w-7 border border-border/30">
          <AvatarImage src={instructorImage || `https://avatar.vercel.sh/${instructor}`} />
          <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">{instructor.charAt(0)}</AvatarFallback>
        </Avatar>
        <span className="text-sm text-muted-foreground font-medium">{instructor}</span>
    </div>
    
      {/* Stats */}
      <div className="flex items-center space-x-2 text-sm mb-4">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-sm text-secondary">{rating}</span>
          <div className="flex items-center space-x-1">
          {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`w-3 h-3 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
              />
          ))}
        </div>
          <span className="text-xs text-muted-foreground">({students.toLocaleString()})</span>
        </div>
      </div>
      
      {/* Course Details */}
      <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-4">
        <div className="flex items-center space-x-1">
          <Users className="w-3 h-3" />
          <span className="capitalize">{level}</span>
        </div>
        </div>
        
      {/* Price */}
      <div className="flex items-center justify-between pt-2 border-t border-border/30">
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-black text-foreground">₹{price}</span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">₹{originalPrice}</span>
          )}
        </div>
        <Button size="sm" className="bg-primary hover:bg-primary/90 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
          Enroll Now
        </Button>
      </div>
    </div>
  </motion.div>
);

// Category Card Component
const CategoryCard = ({ icon, title, courses, color }: { icon: React.ReactNode, title: string, courses: string, color: string }) => (
  <motion.div
    className="bg-white border border-border/30 rounded-xl p-6 text-center group cursor-pointer shadow-sm hover:shadow-lg transition-all duration-300"
    whileHover={{ scale: 1.05, y: -5 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
  >
    <motion.div 
      className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300"
      whileHover={{ rotate: 5 }}
    >
      {icon}
    </motion.div>
    <h3 className="font-bold text-lg mb-2 text-foreground group-hover:text-primary transition-colors duration-300">{title}</h3>
    <p className="text-muted-foreground text-sm font-medium">{courses} courses</p>
  </motion.div>
);

export default function HomePage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { getAllCourses, loading, error } = useCourses();
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/courses?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      router.push('/courses');
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const allCourses = await getAllCourses();
        setCourses(allCourses.slice(0, 8)); // Show first 8 courses
      } catch (err) {
        console.error('Failed to load courses:', err);
        setCourses([]); // Show empty state if no courses
      }
    };
    loadCourses();
  }, [getAllCourses]);

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Full Stack Developer",
      company: "Google",
      content: "SkillAura transformed my career completely. The courses are incredibly well-structured and the instructors are industry experts.",
      image: "https://i.pravatar.cc/150?img=1",
      rating: 5
    },
    {
      name: "Michael Chen",
      role: "Data Scientist",
      company: "Microsoft",
      content: "The practical approach and hands-on projects helped me land my dream job. Best investment I've ever made in my education.",
      image: "https://i.pravatar.cc/150?img=2",
      rating: 5
    },
    {
      name: "Emily Rodriguez",
      role: "UX Designer",
      company: "Adobe",
      content: "From beginner to professional in just 6 months. The quality of content and support is unmatched.",
      image: "https://i.pravatar.cc/150?img=3",
      rating: 5
    }
  ];

  const features = [
    {
      icon: <Video className="w-8 h-8" />,
      title: "Learn at Your Own Pace",
      description: "Access courses 24/7 from any device. Learn when it's convenient for you.",
      color: "blue"
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "Expert Instructors",
      description: "Learn from industry professionals with years of real-world experience.",
      color: "green"
    },
    {
      icon: <Download className="w-8 h-8" />,
      title: "Downloadable Content",
      description: "Download videos and resources for offline learning anytime, anywhere.",
      color: "purple"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Lifetime Access",
      description: "Once enrolled, you have lifetime access to course content and updates.",
      color: "orange"
    }
  ];

  const categories = [
    { 
      icon: <Code className="w-8 h-8" />, 
      title: "Development", 
      courses: "2,500+ courses", 
      color: "blue",
      bgImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400&h=300&fit=crop&crop=center"
    },
    { 
      icon: <Briefcase className="w-8 h-8" />, 
      title: "Business", 
      courses: "1,800+ courses", 
      color: "green",
      bgImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop&crop=center"
    },
    { 
      icon: <Paintbrush className="w-8 h-8" />, 
      title: "Design", 
      courses: "1,200+ courses", 
      color: "purple",
      bgImage: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop&crop=center"
    },
    { 
      icon: <TrendingUp className="w-8 h-8" />, 
      title: "Marketing", 
      courses: "950+ courses", 
      color: "red",
      bgImage: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop&crop=center"
    },
    { 
      icon: <BarChart3 className="w-8 h-8" />, 
      title: "Data Science", 
      courses: "750+ courses", 
      color: "yellow",
      bgImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=300&fit=crop&crop=center"
    },
    { 
      icon: <Smartphone className="w-8 h-8" />, 
      title: "Mobile Development", 
      courses: "650+ courses", 
      color: "pink",
      bgImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop&crop=center"
    }
  ];

  const stats = [
    { number: 57, suffix: "M+", label: "Students", icon: <Users className="w-6 h-6" /> },
    { number: 213, suffix: "K+", label: "Courses", icon: <BookOpen className="w-6 h-6" /> },
    { number: 75, suffix: "K+", label: "Instructors", icon: <GraduationCap className="w-6 h-6" /> },
    { number: 190, suffix: "+", label: "Countries", icon: <Globe className="w-6 h-6" /> }
  ];

  return (
    <div className="min-h-screen bg-background" style={scrollStyle}>
      <Header />

      {/* Hero Section - Updated according to Figma design */}
      <section className="bg-slate-50 section-padding overflow-hidden border-b border-border/50 relative">
        {/* Background Badge */}
        <div className="absolute top-4 sm:top-8 left-1/2 transform -translate-x-1/2 z-10">
          <Badge className="bg-primary/10 text-primary border border-primary/20 text-xs sm:text-sm px-3 sm:px-6 py-1.5 sm:py-2 rounded-full font-semibold backdrop-blur-sm">
            ⭐ Join 57M+ learners worldwide
          </Badge>
        </div>

        <div className="container mx-auto container-padding pt-12 sm:pt-2">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-6"
            >
              <div className="space-y-4">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-[1.1] tracking-tight font-poppins">
                  <span className="font-black bg-gradient-to-r from-foreground via-foreground to-primary bg-clip-text text-transparent" style={{ fontWeight: 700 }}>Ready to Start Your{" "}</span>
                  <span className="text-primary font-black bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent animate-pulse" style={{ fontWeight: 700 }}>
                    Learning Journey?
                  </span>
                </h1>
                
                <p className="text-lg md:text-xl text-muted-foreground/80 leading-relaxed max-w-2xl font-normal">
                  Transform your career with world-class courses from industry experts.{" "}
                  <br />
                  <span className="text-foreground font-medium">Start learning today!</span>
                </p>
              </div>
              
              {/* Search Bar */}
              <motion.form
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="relative max-w-2xl"
              >
                <div className="relative">
                  <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4 sm:w-5 sm:h-5" />
                  <Input
                    type="text"
                    placeholder="What do you want to learn today?"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 sm:pl-12 pr-20 sm:pr-32 py-2.5 sm:py-3 h-10 sm:h-12 text-sm sm:text-base bg-white border-2 border-border/30 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 shadow-lg transition-all duration-300"
                  />
                  <Button
                    type="submit"
                    className="absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 bg-primary hover:bg-primary/90 text-white px-3 sm:px-5 py-1.5 sm:py-2 h-7 sm:h-8 text-xs sm:text-sm rounded-lg font-semibold transition-all duration-300"
                  >
                    Search
                  </Button>
                </div>
              </motion.form>
              
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Link href="/auth/register" className="w-full sm:w-auto">
                  <motion.div
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-full sm:w-auto"
                  >
                    <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white text-sm sm:text-base px-4 sm:px-6 py-2.5 sm:py-3 h-10 sm:h-12 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                        initial={false}
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 2, 
                          ease: "linear",
                          repeatDelay: 3
                        }}
                      />
                      <PlayCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-2 group-hover:animate-pulse" />
                      <span className="relative z-10">Get Started Free</span>
                      <motion.div
                        className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        ✨
                      </motion.div>
                    </Button>
                  </motion.div>
                </Link>
                <Link href="/courses" className="w-full sm:w-auto">
                  <motion.div
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="w-full sm:w-auto"
                  >
                    <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white text-sm sm:text-base px-4 sm:px-6 py-2.5 sm:py-3 h-10 sm:h-12 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-green-500 to-blue-500 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                        initial={false}
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 2.5, 
                          ease: "linear",
                          repeatDelay: 4
                        }}
                      />
                      <BookOpen className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                      <span className="relative z-10">Browse Courses</span>
                      <motion.div
                        className="absolute right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        animate={{ rotate: [0, 360] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                      >
                        📚
                      </motion.div>
                    </Button>
                  </motion.div>
                </Link>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center space-x-6 pt-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-xs text-muted-foreground font-medium">30-Day Money Back Guarantee</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Award className="w-4 h-4 text-blue-500" />
                  <span className="text-xs text-muted-foreground font-medium">Lifetime Access</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="w-4 h-4 text-purple-500" />
                  <span className="text-xs text-muted-foreground font-medium">Expert Support</span>
                </div>
              </div>
            </motion.div>

            {/* Hero Image with Floating Elements */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative w-full max-w-lg mx-auto">
                {/* Main Hero Image */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-border/20">
                  <img 
                    src="/images/skill_aura.webp" 
                    alt="Learning Journey" 
                    className="w-full h-auto object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/images/skill_aura.webp";
                    }}
                  />
                  
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                </div>

                {/* Floating Educational Elements */}
                <motion.div
                  animate={{ 
                    y: [0, -15, 0],
                    rotate: [0, 2, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-6 -left-6 bg-white rounded-2xl p-4 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Code className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground">Development</div>
                      <div className="text-xs text-muted-foreground">2,500+ courses</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, 12, 0],
                    rotate: [0, -2, 0]
                  }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -top-4 -right-8 bg-white rounded-2xl p-4 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                      <Briefcase className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground">Business</div>
                      <div className="text-xs text-muted-foreground">1,800+ courses</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, -8, 0],
                    x: [0, 5, 0]
                  }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                  className="absolute bottom-8 -left-8 bg-white rounded-2xl p-4 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                      <Paintbrush className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground">Design</div>
                      <div className="text-xs text-muted-foreground">1,200+ courses</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, 10, 0],
                    rotate: [0, 1, 0]
                  }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute bottom-4 -right-6 bg-white rounded-2xl p-4 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-orange-600" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-foreground">Marketing</div>
                      <div className="text-xs text-muted-foreground">950+ courses</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, -12, 0],
                    scale: [1, 1.05, 1]
                  }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl p-3 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-foreground">Data Science</div>
                      <div className="text-xs text-muted-foreground">750+ courses</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, 8, 0],
                    x: [0, -3, 0]
                  }}
                  transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                  className="absolute top-1/3 -right-4 bg-white rounded-2xl p-3 shadow-xl border border-border/30 z-10"
                >
                  <div className="flex items-center space-x-2">
                    <div className="w-10 h-10 bg-pink-100 rounded-xl flex items-center justify-center">
                      <Smartphone className="w-5 h-5 text-pink-600" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-foreground">Mobile Dev</div>
                      <div className="text-xs text-muted-foreground">650+ courses</div>
                    </div>
                  </div>
                </motion.div>

                {/* Floating academic elements */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute top-8 left-8 w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center shadow-lg opacity-80"
                >
                  <GraduationCap className="w-8 h-8 text-white" />
                </motion.div>

                <motion.div
                  animate={{ 
                    y: [0, -5, 0],
                    rotate: [0, 5, 0]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 2.5 }}
                  className="absolute bottom-16 left-4 w-12 h-12 bg-green-600 rounded-full flex items-center justify-center shadow-lg opacity-80"
                >
                  <BookOpen className="w-6 h-6 text-white" />
                </motion.div>

                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, -5, 0]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute top-16 right-4 w-14 h-14 bg-purple-600 rounded-full flex items-center justify-center shadow-lg opacity-80"
                >
                  <Award className="w-7 h-7 text-white" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-slate-50 border-b border-border/50">
        <div className="container mx-auto container-padding">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Trusted by millions worldwide
            </h2>
            <p className="text-lg text-muted-foreground">
              Join our global community of learners and professionals
            </p>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
            <motion.div 
                key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center group"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-primary shadow-lg border border-border/20 group-hover:scale-110 transition-transform duration-300">
                    {stat.icon}
                  </div>
                </div>
                <StatsCounter number={stat.number} suffix={stat.suffix} />
                <p className="text-muted-foreground font-semibold mt-2">{stat.label}</p>
            </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section - Updated to match the provided design */}
      <section id="categories" className="section-padding bg-gray-50">
        <div className="container mx-auto container-padding">
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-gray-900">
              Top <span className="text-blue-600">Categories</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Choose from hundreds of courses in the most in-demand skills
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => (
            <motion.div 
                key={category.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
            >
                <div className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 aspect-[4/3]">
                  {/* Background Image */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${category.bgImage})` }}
                  >
                    {/* Dark overlay */}
                    <div className="absolute inset-0 bg-black/50 group-hover:bg-black/40 transition-all duration-300"></div>
                  </div>
                  
                  {/* Content */}
                  <div className="relative z-10 p-6 h-full flex flex-col justify-between text-white">
                    {/* Icon */}
                    <div className="flex justify-start">
                      <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-all duration-300">
                        <div className="text-white text-xl">
                          {category.icon}
                        </div>
                      </div>
                    </div>
                    
                    {/* Title and Course Count */}
                    <div className="text-left">
                      <h3 className="font-bold text-xl mb-2 text-white group-hover:text-white transition-colors duration-300">
                        {category.title}
                      </h3>
                      <p className="text-sm text-white/90 font-medium">
                        {category.courses}
                      </p>
                    </div>
                  </div>
                  
                  {/* Hover indicator */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
          
      {/* Featured Courses Section */}
      <section id="courses" className="section-padding bg-slate-50">
        <div className="container mx-auto container-padding">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-foreground">
              Featured <span className="text-primary">Courses</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Learn from the best courses taught by world-class instructors
            </p>
            </motion.div>
            
            {courses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {courses.map((course, index) => (
                    <motion.div
                      key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <CourseCard
                      title={course.title}
                      description={course.description}
                      duration={course.duration ? course.duration.toString() + " min" : "Self-paced"}
                      image={course.thumbnail || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400"}
                      price={course.price}
                      originalPrice={course.price * 1.5}
                      rating={course.rating || 4.6}
                      students={course.enrolledStudents || Math.floor(Math.random() * 50000) + 10000}
                      bestseller={index < 2}
                      instructor={"Expert Instructor"}
                      level={course.level || "beginner"}
                    />
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center py-16"
              >
                <div className="max-w-md mx-auto">
                  <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-foreground mb-2">No Courses Available Yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Our amazing instructors are preparing incredible courses for you. Check back soon!
                  </p>
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                    <Link href="/auth/register">
                      <GraduationCap className="w-5 h-5 mr-2" />
                      Join as Instructor
                    </Link>
                  </Button>
                </div>
              </motion.div>
            )}
                          
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link href="/courses">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-white text-lg px-8 py-4 h-14 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                View All Courses
                <ArrowRight className="w-5 h-5 ml-3" />
              </Button>
            </Link>
            </motion.div>
        </div>
      </section>

      {/* Why Choose SkillAura Section - Updated according to Figma design */}
      <section className="section-padding bg-white">
        <div className="container mx-auto container-padding">
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-foreground">
              Why Choose <span className="text-primary">SkillAura</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We provide everything you need to succeed in your learning journey
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Learn at Your Own Pace */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0 * 0.1 }}
            >
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-8 text-center h-full group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative">
                  {/* Featured image for this section */}
                  <div className="w-full h-40 mb-6 rounded-xl overflow-hidden bg-blue-100 flex items-center justify-center">
                    <img 
                      src="/images/skill_aura.webp" 
                      alt="Learn at your own pace"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "/images/skill_aura.webp";
                      }}
                    />
                  </div>
                  
                  <motion.div 
                    className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-blue-600 text-white flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg"
                    whileHover={{ rotate: 10 }}
                  >
                    <Video className="w-8 h-8" />
                  </motion.div>
                  
                  <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-blue-600 transition-colors duration-300">Learn at Your Own Pace</h3>
                  <p className="text-muted-foreground leading-relaxed">Access courses 24/7 from any device. Learn when it's convenient for you.</p>
                </div>
              </div>
            </motion.div>

            {/* Expert Instructors */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 1 * 0.1 }}
            >
              <div className="bg-green-50 border border-green-200 rounded-2xl p-8 text-center h-full group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative">
                  <div className="w-full h-40 mb-6 rounded-xl overflow-hidden bg-green-100 flex items-center justify-center">
                    <img 
                      src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=300&h=160&fit=crop&crop=center" 
                      alt="Expert instructors"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <motion.div 
                    className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-green-600 text-white flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg"
                    whileHover={{ rotate: 10 }}
                  >
                    <Award className="w-8 h-8" />
                  </motion.div>
                  
                  <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-green-600 transition-colors duration-300">Expert Instructors</h3>
                  <p className="text-muted-foreground leading-relaxed">Learn from industry professionals with years of real-world experience.</p>
                </div>
              </div>
            </motion.div>

            {/* Downloadable Content */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 2 * 0.1 }}
            >
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-8 text-center h-full group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative">
                  <div className="w-full h-40 mb-6 rounded-xl overflow-hidden bg-purple-100 flex items-center justify-center">
                    <img 
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=300&h=160&fit=crop&crop=center" 
                      alt="Downloadable content"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <motion.div 
                    className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-purple-600 text-white flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg"
                    whileHover={{ rotate: 10 }}
                  >
                    <Download className="w-8 h-8" />
                  </motion.div>
                  
                  <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-purple-600 transition-colors duration-300">Downloadable Content</h3>
                  <p className="text-muted-foreground leading-relaxed">Download videos and resources for offline learning anytime, anywhere.</p>
                </div>
              </div>
            </motion.div>

            {/* Lifetime Access */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 3 * 0.1 }}
            >
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-8 text-center h-full group cursor-pointer shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative overflow-hidden">
                <div className="absolute inset-0 bg-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative">
                  <div className="w-full h-40 mb-6 rounded-xl overflow-hidden bg-orange-100 flex items-center justify-center">
                    <img 
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=160&fit=crop&crop=center" 
                      alt="Lifetime access"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <motion.div 
                    className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-orange-600 text-white flex items-center justify-center group-hover:scale-110 transition-all duration-300 shadow-lg"
                    whileHover={{ rotate: 10 }}
                  >
                    <Shield className="w-8 h-8" />
                  </motion.div>
                  
                  <h3 className="text-xl font-bold mb-4 text-foreground group-hover:text-orange-600 transition-colors duration-300">Lifetime Access</h3>
                  <p className="text-muted-foreground leading-relaxed">Once enrolled, you have lifetime access to course content and updates.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section-padding bg-slate-50">
        <div className="container mx-auto container-padding">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-foreground">
              Student <span className="text-primary">Success Stories</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Join millions of learners who have transformed their careers with SkillAura
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
            <motion.div
                key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
              >
                <TestimonialCard {...testimonial} />
            </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ready to Start Your Learning Journey CTA Section - Updated according to Figma design */}
      <section className="section-padding bg-primary text-white relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-white rounded-full blur-2xl"></div>
        </div>
        
        <div className="container mx-auto container-padding text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-tight">
                Ready to Start Your{" "}
                <span className="text-yellow-300">Learning Journey?</span>
              </h2>
              <p className="text-xl md:text-2xl mb-4 text-white/90 max-w-3xl mx-auto leading-relaxed">
                Transform your career with world-class courses from industry experts.
              </p>
              <p className="text-lg text-white/80 max-w-2xl mx-auto">
                Start learning today!
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            >
              <Link href="/auth/register">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4 h-14 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 min-w-[200px]">
                  <PlayCircle className="w-5 h-5 mr-3" />
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-3" />
                </Button>
              </Link>
              <Link href="/courses">
                <Button size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-4 h-14 font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 min-w-[200px]">
                  <BookOpen className="w-5 h-5 mr-3" />
                  Browse Courses
                  <ArrowRight className="w-5 h-5 ml-3" />
                </Button>
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
              className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-12 text-sm"
            >
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-300" />
                <span className="text-white/90 font-medium">30-Day Money Back Guarantee</span>
              </div>
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-yellow-300" />
                <span className="text-white/90 font-medium">Lifetime Access</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-300" />
                <span className="text-white/90 font-medium">Expert Support</span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Floating academic elements */}
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            rotate: [0, 10, 0]
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-20 w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm hidden lg:flex"
        >
          <GraduationCap className="w-8 h-8 text-white" />
        </motion.div>

        <motion.div
          animate={{ 
            y: [0, 15, 0],
            rotate: [0, -5, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-20 right-20 w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm hidden lg:flex"
        >
          <BookOpen className="w-10 h-10 text-white" />
        </motion.div>

        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, -5, 0]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute top-1/2 left-10 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm hidden lg:flex"
        >
          <Target className="w-6 h-6 text-white" />
        </motion.div>

        <motion.div
          animate={{ 
            y: [0, -10, 0],
            x: [0, 5, 0]
          }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 3 }}
          className="absolute top-1/3 right-10 w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm hidden lg:flex"
        >
          <Star className="w-7 h-7 text-white" />
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
