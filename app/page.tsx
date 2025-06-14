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
  MapPin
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
    className="course-card-modern bg-card p-8 h-full"
    whileHover={{ y: -8 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    {/* Rating Stars */}
    <div className="rating-stars mb-4">
      {[...Array(5)].map((_, i) => (
        <Star 
          key={i} 
          className={`rating-star ${i < rating ? 'filled' : 'empty'}`}
          fill="currentColor"
        />
      ))}
    </div>
    
    {/* Quote */}
    <blockquote className="text-lg text-foreground/80 mb-6 leading-relaxed">
        "{content}"
    </blockquote>
    
    {/* Profile */}
    <div className="flex items-center space-x-4">
      <Avatar className="h-14 w-14 border-2 border-primary/20">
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
    className="card-interactive p-8 text-center h-full group"
    whileHover={{ scale: 1.05 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5 }}
  >
    <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
    <h3 className="text-xl font-bold mb-4 text-foreground">{title}</h3>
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
  totalHours?: number;
  lectures?: number;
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
  lastUpdated,
  totalHours,
  lectures
}: CourseCardProps) => (
  <motion.div
    className="bg-card border border-border/30 rounded-xl overflow-hidden shadow-sm transition-all duration-300 hover:shadow-xl hover:border-border hover:-translate-y-2 cursor-pointer group"
    whileHover={{ y: -8 }}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    {/* Image Container */}
    <div className="relative">
      <img 
        src={image} 
        alt={title} 
        className="aspect-video w-full object-cover transition-all duration-500 group-hover:scale-105"
        onError={(e) => {
          e.currentTarget.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop";
        }}
      />
      {bestseller && (
        <Badge className="bg-gradient-to-r from-orange-400 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm absolute top-3 left-3">
          Bestseller
        </Badge>
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
        <PlayCircle className="w-16 h-16 text-white opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300" />
      </div>
    </div>

    {/* Content */}
    <div className="p-5 space-y-3">
      <div className="flex items-start justify-between mb-3">
        <Badge variant="outline" className="text-xs capitalize bg-primary/10 text-primary border-primary/20">
          {level}
        </Badge>
        <Heart className="w-5 h-5 text-muted-foreground hover:text-red-500 cursor-pointer transition-colors" />
      </div>
      
      <h3 className="font-semibold text-lg text-foreground transition-colors duration-200 line-clamp-2 group-hover:text-primary mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{description}</p>
      
      {/* Instructor */}
      <div className="flex items-center space-x-2 mb-4">
        <Avatar className="h-6 w-6">
          <AvatarImage src={instructorImage || `https://avatar.vercel.sh/${instructor}`} />
          <AvatarFallback className="text-xs bg-primary/10 text-primary">{instructor.charAt(0)}</AvatarFallback>
        </Avatar>
        <span className="text-sm text-muted-foreground font-medium">{instructor}</span>
    </div>
    
      {/* Stats */}
      <div className="flex items-center space-x-2 text-sm mb-4">
        <div className="flex items-center space-x-2">
          <span className="font-bold text-sm text-orange-500">{rating}</span>
          <div className="flex items-center space-x-1">
          {[...Array(5)].map((_, i) => (
              <Star 
                key={i} 
                className={`w-3 h-3 ${i < Math.floor(rating) ? 'text-orange-400 fill-current' : 'text-gray-300'}`}
              />
          ))}
        </div>
          <span className="text-xs text-muted-foreground">({students.toLocaleString()})</span>
        </div>
      </div>
      
      {/* Course Details */}
      <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-4">
        {totalHours && (
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{totalHours}h</span>
          </div>
        )}
        {lectures && (
          <div className="flex items-center space-x-1">
            <Video className="w-3 h-3" />
            <span>{lectures} lectures</span>
          </div>
        )}
        <div className="flex items-center space-x-1">
          <Users className="w-3 h-3" />
          <span className="capitalize">{level}</span>
        </div>
        </div>
        
      {/* Price */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-2xl font-black text-foreground">₹{price}</span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">₹{originalPrice}</span>
          )}
        </div>
        <Button size="sm" className="bg-gradient-to-r from-primary to-blue-600 text-primary-foreground hover:from-primary/90 hover:to-blue-600/90 shadow-md hover:shadow-lg">
          Enroll Now
        </Button>
      </div>
    </div>
  </motion.div>
);

// Category Card Component
const CategoryCard = ({ icon, title, courses, color }: { icon: React.ReactNode, title: string, courses: string, color: string }) => (
  <motion.div
    className="card-interactive p-6 text-center group"
    whileHover={{ scale: 1.05 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
  >
    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="font-bold text-lg mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{courses} courses</p>
  </motion.div>
);

export default function HomePage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [courses, setCourses] = useState<Course[]>([]);
  const { getAllCourses, loading, error } = useCourses();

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
        if (allCourses.length > 0) {
          setCourses(allCourses.slice(0, 8)); // Show first 8 courses
        } else {
          // Show mock courses if no courses found in database
          const mockCourses = [
            {
              id: "1",
              title: "Complete React Developer Course",
              description: "Learn React from scratch and build amazing web applications",
              thumbnail: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400",
              price: 2999,
              rating: 4.8,
              enrolledStudents: 15420,
              level: "beginner" as const,
              category: "Programming",
              duration: 2400,
              tutorId: "instructor1",
              status: "published" as const,
              modules: [],
              certificateUrl: null,
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "2", 
              title: "Advanced JavaScript Masterclass",
              description: "Master modern JavaScript concepts and ES6+ features",
              thumbnail: "https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400",
              price: 3499,
              rating: 4.9,
              enrolledStudents: 12350,
              level: "advanced" as const,
              category: "Programming",
              duration: 1800,
              tutorId: "instructor2",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "3",
              title: "UI/UX Design Fundamentals",
              description: "Learn the principles of user interface and experience design",
              thumbnail: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400",
              price: 2499,
              rating: 4.7,
              enrolledStudents: 8940,
              level: "beginner" as const,
              category: "Design",
              duration: 1500,
              tutorId: "instructor3",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "4",
              title: "Digital Marketing Strategy",
              description: "Comprehensive digital marketing course for businesses",
              thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400",
              price: 1999,
              rating: 4.6,
              enrolledStudents: 11200,
              level: "intermediate" as const,
              category: "Marketing",
              duration: 1200,
              tutorId: "instructor4",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "5",
              title: "Python for Data Science",
              description: "Learn Python programming for data analysis and machine learning",
              thumbnail: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400",
              price: 3999,
              rating: 4.9,
              enrolledStudents: 18750,
              level: "intermediate" as const,
              category: "Data Science",
              duration: 2800,
              tutorId: "instructor5",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "6",
              title: "Mobile App Development with Flutter",
              description: "Build cross-platform mobile apps using Flutter and Dart",
              thumbnail: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400",
              price: 4499,
              rating: 4.8,
              enrolledStudents: 9830,
              level: "intermediate" as const,
              category: "Mobile Development",
              duration: 3200,
              tutorId: "instructor6",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "7",
              title: "Business Analytics & Intelligence",
              description: "Learn to make data-driven business decisions",
              thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400",
              price: 2799,
              rating: 4.7,
              enrolledStudents: 7450,
              level: "advanced" as const,
              category: "Business",
              duration: 2000,
              tutorId: "instructor7",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            },
            {
              id: "8",
              title: "Cybersecurity Fundamentals",
              description: "Essential cybersecurity concepts and practices",
              thumbnail: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400",
              price: 3299,
              rating: 4.8,
              enrolledStudents: 6240,
              level: "beginner" as const,
              category: "Technology",
              duration: 1600,
              tutorId: "instructor8",
              status: "published" as const,
              modules: [],
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ];
          setCourses(mockCourses as Course[]);
        }
      } catch (err) {
        console.error('Failed to load courses:', err);
        // Set empty courses array to show no courses message
        setCourses([]);
      }
    };
    loadCourses();
  }, [getAllCourses]);

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Full Stack Developer",
      company: "Google",
      content: "MoonGlade transformed my career completely. The courses are incredibly well-structured and the instructors are industry experts.",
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
    { icon: <Code className="w-8 h-8" />, title: "Development", courses: "2,500+", color: "blue" },
    { icon: <Briefcase className="w-8 h-8" />, title: "Business", courses: "1,800+", color: "green" },
    { icon: <Paintbrush className="w-8 h-8" />, title: "Design", courses: "1,200+", color: "purple" },
    { icon: <TrendingUp className="w-8 h-8" />, title: "Marketing", courses: "950+", color: "red" },
    { icon: <BarChart3 className="w-8 h-8" />, title: "Data Science", courses: "750+", color: "yellow" },
    { icon: <Smartphone className="w-8 h-8" />, title: "Mobile Development", courses: "650+", color: "pink" }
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

      {/* Hero Section */}
      <section className="hero-gradient section-padding overflow-hidden">
        <div className="container mx-auto container-padding">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
        <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="space-y-6">
            <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Badge className="badge-primary mb-4 text-sm px-4 py-2">
                    🔥 #1 Online Learning Platform
                  </Badge>
            </motion.div>
                
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-foreground leading-[1.1]">
                  Learn Without{" "}
                  <span className="text-gradient bg-gradient-to-r from-primary via-blue-600 to-secondary bg-clip-text text-transparent">
                    Limits
                  </span>
                </h1>
                
                <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed max-w-2xl">
                  Start, switch, or advance your career with more than{" "}
                  <span className="font-bold text-primary">213,000 courses</span>,{" "}
                  <span className="font-bold text-secondary">Professional Certificates</span>, and{" "}
                  <span className="font-bold text-primary">degree programs</span> from world-class instructors.
                </p>
        </div>
        
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="btn-primary-gradient text-lg px-8 py-4 h-14">
                  <PlayCircle className="w-5 h-5 mr-3" />
                  Start Learning Today
                </Button>
                <Button size="lg" variant="outline" className="border-2 border-primary/20 bg-transparent text-primary hover:bg-primary hover:text-primary-foreground text-lg px-8 py-4 h-14 font-semibold">
                  <Eye className="w-5 h-5 mr-3" />
                  Explore Courses
                </Button>
        </div>

              {/* Trust Indicators */}
              <div className="flex items-center space-x-8 pt-8">
                <div className="text-center">
                  <div className="text-2xl font-black text-primary">4.8/5</div>
                  <div className="text-sm text-muted-foreground">Course Rating</div>
              </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-primary">50M+</div>
                  <div className="text-sm text-muted-foreground">Happy Students</div>
              </div>
                <div className="text-center">
                  <div className="text-2xl font-black text-primary">100K+</div>
                  <div className="text-sm text-muted-foreground">Expert Instructors</div>
                </div>
              </div>
            </motion.div>

            {/* Hero Image/Animation */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative"
            >
              <div className="relative">
                <div className="w-full max-w-lg mx-auto">
                  <div className="relative bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl p-8 backdrop-blur-sm border border-border/50">
                    <div className="space-y-6">
                      {/* Floating Course Cards */}
            <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="bg-card rounded-xl p-4 shadow-lg border border-border/30"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Code className="w-6 h-6 text-primary" />
              </div>
                          <div>
                            <div className="font-semibold">Web Development</div>
                            <div className="text-sm text-muted-foreground">2.5M+ students</div>
          </div>
        </div>
                      </motion.div>

                      <motion.div
                        animate={{ y: [0, 10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
                        className="bg-card rounded-xl p-4 shadow-lg border border-border/30 ml-8"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center">
                            <Briefcase className="w-6 h-6 text-secondary" />
          </div>
                          <div>
                            <div className="font-semibold">Business Strategy</div>
                            <div className="text-sm text-muted-foreground">1.8M+ students</div>
          </div>
                        </div>
                      </motion.div>
          
          <motion.div 
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity, delay: 2 }}
                        className="bg-card rounded-xl p-4 shadow-lg border border-border/30"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                            <Paintbrush className="w-6 h-6 text-green-500" />
              </div>
                          <div>
                            <div className="font-semibold">UI/UX Design</div>
                            <div className="text-sm text-muted-foreground">1.3M+ students</div>
            </div>
              </div>
                      </motion.div>
            </div>
              </div>
            </div>
            </div>
          </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto container-padding">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
            <motion.div 
                key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                    {stat.icon}
                  </div>
                </div>
                <StatsCounter number={stat.number} suffix={stat.suffix} />
                <p className="text-muted-foreground font-medium mt-2">{stat.label}</p>
            </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="section-padding">
        <div className="container mx-auto container-padding">
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Top <span className="text-gradient">Categories</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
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
                <CategoryCard {...category} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
          
      {/* Featured Courses Section */}
      <section id="courses" className="section-padding bg-muted/30">
        <div className="container mx-auto container-padding">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Featured <span className="text-gradient">Courses</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Learn from the best courses taught by world-class instructors
            </p>
            </motion.div>
            
              {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="card-modern p-0 overflow-hidden">
                  <div className="skeleton w-full h-48 rounded-t-xl"></div>
                  <div className="p-5 space-y-3">
                    <div className="skeleton h-4 w-3/4 rounded"></div>
                    <div className="skeleton h-3 w-full rounded"></div>
                    <div className="skeleton h-3 w-2/3 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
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
                    totalHours={Math.floor(Math.random() * 30) + 10}
                    lectures={Math.floor(Math.random() * 100) + 20}
                  />
                </motion.div>
              ))}
                            </div>
                          )}
                          
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link href="/courses">
              <Button size="lg" className="btn-primary-gradient text-lg px-8 py-4">
                View All Courses
                <ArrowRight className="w-5 h-5 ml-3" />
              </Button>
            </Link>
            </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding">
        <div className="container mx-auto container-padding">
          <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Why Choose <span className="text-gradient">MoonGlade</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We provide everything you need to succeed in your learning journey
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
            <motion.div 
                key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
            >
                <FeatureCard {...feature} />
            </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="section-padding bg-muted/30">
        <div className="container mx-auto container-padding">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Student <span className="text-gradient">Success Stories</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Join millions of learners who have transformed their careers with MoonGlade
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

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary to-blue-600 text-white">
        <div className="container mx-auto container-padding text-center">
                <motion.div
            initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <h2 className="text-4xl md:text-5xl font-black mb-6">
              Ready to Start Your Learning Journey?
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join over 57 million students worldwide and gain skills that will advance your career
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth/signup">
                <Button size="lg" variant="secondary" className="btn-secondary-gradient text-lg px-8 py-4 h-14">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-3" />
              </Button>
              </Link>
              <Link href="/courses">
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary text-lg px-8 py-4 h-14 font-semibold">
                  Browse Courses
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <PopupAd />
    </div>
  );
}
