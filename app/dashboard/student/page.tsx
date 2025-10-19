"use client";

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useAnnouncements, Announcement } from '@/hooks/use-announcements';
import { Course, CourseProgress } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Clock,
  Medal,
  Search,
  Filter,
  GraduationCap,
  PlayCircle,
  Star,
  Calendar,
  Award,
  TrendingUp,
  Target,
  Users,
  ChevronRight,
  Flame,
  Bookmark
} from 'lucide-react';
import Link from 'next/link';
import { AnnouncementBanner } from '@/components/ui/announcement-banner';
import { ProfileCompletionBanner } from '@/components/ui/profile-completion-banner';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function StudentDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { getEnrolledCourses, getCourseProgress } = useCourses();
  const { getAnnouncementsForUser } = useAnnouncements();
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [coursesProgress, setCoursesProgress] = useState<Record<string, CourseProgress>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentAnnouncementIndex, setCurrentAnnouncementIndex] = useState(0);
  const announcementsFetchedRef = useRef(false);

  useEffect(() => {
    if (user?.id) {
      loadCourses();
      loadAnnouncements();
    }
  }, [user]);

  const loadCourses = async () => {
    try {
      console.log('Student Dashboard: Loading courses for user:', user?.id);
      setLoading(true);
      const enrolledCourses = await getEnrolledCourses(user!.id);
      
      console.log('Student Dashboard: Received enrolled courses:', enrolledCourses);
      console.log('Student Dashboard: Number of courses:', enrolledCourses.length);
      
      // Fetch progress for each course
      const progressPromises = enrolledCourses.map(async (course) => {
        console.log('Student Dashboard: Fetching progress for course:', course.title);
        const progress = await getCourseProgress(user!.id, course.id);
        return [course.id, progress];
      });
      
      const progressResults = await Promise.all(progressPromises);
      const progressMap = Object.fromEntries(progressResults);
      
      console.log('Student Dashboard: Setting courses state with:', enrolledCourses);
      setCourses(enrolledCourses);
      setCoursesProgress(progressMap);
    } catch (error) {
      console.error('Student Dashboard: Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAnnouncements = async () => {
    if (!user?.role || announcementsFetchedRef.current) return;
    
    try {
      const announcementsData = await getAnnouncementsForUser(user.role);
      setAnnouncements(announcementsData);
      announcementsFetchedRef.current = true;
    } catch (error) {
      console.error('Error loading announcements:', error);
    }
  };

  const handleDismissAnnouncement = () => {
    if (currentAnnouncementIndex < announcements.length - 1) {
      setCurrentAnnouncementIndex(currentAnnouncementIndex + 1);
    } else {
      // All announcements have been viewed
      setAnnouncements([]);
      setCurrentAnnouncementIndex(0);
    }
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || course.category.toLowerCase() === selectedCategory;
    const matchesLevel = selectedLevel === 'all' || course.level === selectedLevel;
    
    return matchesSearch && matchesCategory && matchesLevel;
  });

  // Calculate statistics
  const totalCourses = courses.length;
  const completedCourses = courses.filter(course => {
    const progress = coursesProgress[course.id];
    return progress && progress.certificateIssued;
  }).length;
  const inProgressCourses = courses.filter(course => {
    const progress = coursesProgress[course.id];
    return progress && progress.overallProgress > 0 && !progress.certificateIssued;
  }).length;
  const totalHours = courses.reduce((sum, course) => sum + (course.duration || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Announcements */}
      {announcements.length > 0 && (
        <div className="p-6 pb-0">
          <AnnouncementBanner
            announcement={announcements[currentAnnouncementIndex]}
            onDismiss={handleDismissAnnouncement}
          />
        </div>
      )}

      {/* Profile Completion Banner */}
      {user && user.profileCompleted === false && (
        <div className="p-6 pb-0">
          <ProfileCompletionBanner userName={user.name || ''} />
        </div>
      )}

      <div className="p-3 sm:p-4 md:p-6 space-y-4 sm:space-y-6 md:space-y-8">
        {/* Header Section */}
        <motion.div 
          className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 border border-border/50 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 md:space-x-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              >
                <Avatar className="h-16 w-16 sm:h-18 sm:w-18 md:h-20 md:w-20 border-4 border-primary/20 shadow-lg">
                  <AvatarImage src={user?.avatar || `https://avatar.vercel.sh/${user?.name}`} />
                  <AvatarFallback className="text-lg sm:text-xl font-bold bg-primary/10 text-primary">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </motion.div>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">
                  Welcome back, <span className="text-primary">{user?.name}</span>
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground flex items-center justify-center sm:justify-start">
                  <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-primary" />
                  Continue your learning journey
                </p>
              </div>
            </div>
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto">
                  <Link href="/courses">
                    <BookOpen className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> 
                    Browse Courses
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="lg" variant="outline" className="border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300 w-full sm:w-auto">
                  <Target className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Set Goals
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <motion.div whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.3 }}>
            <Card className="bg-white border border-border/50 hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-wide mb-1">Total Courses</p>
                    <p className="text-2xl sm:text-3xl font-bold text-foreground">{totalCourses}</p>
                  </div>
                  <motion.div 
                    className="bg-blue-100 p-2 sm:p-3 rounded-xl text-blue-600 group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.3 }}>
            <Card className="bg-white border border-border/50 hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-wide mb-1">Completed</p>
                    <p className="text-2xl sm:text-3xl font-bold text-foreground">{completedCourses}</p>
                  </div>
                  <motion.div 
                    className="bg-green-100 p-2 sm:p-3 rounded-xl text-green-600 group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <Medal className="h-5 w-5 sm:h-6 sm:w-6" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.3 }}>
            <Card className="bg-white border border-border/50 hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-wide mb-1">In Progress</p>
                    <p className="text-2xl sm:text-3xl font-bold text-foreground">{inProgressCourses}</p>
                  </div>
                  <motion.div 
                    className="bg-orange-100 p-2 sm:p-3 rounded-xl text-orange-600 group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02, y: -2 }} transition={{ duration: 0.3 }}>
            <Card className="bg-white border border-border/50 hover:shadow-lg transition-all duration-300 group">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-wide mb-1">Total Hours</p>
                    <p className="text-2xl sm:text-3xl font-bold text-foreground">{Math.round(totalHours / 60)}h</p>
                  </div>
                  <motion.div 
                    className="bg-purple-100 p-2 sm:p-3 rounded-xl text-purple-600 group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div 
          className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-border/50 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 sm:h-5 sm:w-5" />
                <Input
                  placeholder="Search your courses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 sm:pl-12 h-10 sm:h-12 text-base sm:text-lg border-border/30 focus:border-primary"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full sm:w-[180px] lg:w-[200px] h-10 sm:h-12">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="programming">Programming</SelectItem>
                  <SelectItem value="design">Design</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="data-science">Data Science</SelectItem>
                </SelectContent>
              </Select>
              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-full sm:w-[180px] lg:w-[200px] h-10 sm:h-12">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </motion.div>

        {/* Course Grid */}
        <motion.div 
          className="space-y-4 sm:space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-primary" />
              Your Courses ({filteredCourses.length})
            </h2>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  console.log('Manual refresh clicked');
                  loadCourses();
                }}
                className="w-full sm:w-auto"
              >
                Refresh Courses
              </Button>
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 w-full sm:w-auto">
                View All <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <Card className="p-8 sm:p-12 text-center bg-white border border-border/50 shadow-sm">
              <div className="max-w-md mx-auto">
                <BookOpen className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg sm:text-xl font-semibold text-foreground mb-2">No courses found</h3>
                <p className="text-sm sm:text-base text-muted-foreground mb-6">
                  {searchTerm || selectedCategory !== 'all' || selectedLevel !== 'all'
                    ? "Try adjusting your search or filters"
                    : "Start your learning journey by enrolling in a course"
                  }
                </p>
                <Button asChild className="bg-primary hover:bg-primary/90 text-white w-full sm:w-auto">
                  <Link href="/courses">
                    <BookOpen className="mr-2 h-4 w-4" />
                    Browse Courses
                  </Link>
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course, index) => {
                const progress = coursesProgress[course.id];
                const progressPercentage = progress ? progress.overallProgress : 0;
                
                return (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <Link href={`/dashboard/student/courses/${course.id}`}>
                      <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-border/50 overflow-hidden h-full bg-white">
                        <div className="relative overflow-hidden">
                          <div className="aspect-video bg-slate-100 border-b border-border/30 relative">
                            {course.thumbnail ? (
                              <img 
                                src={course.thumbnail} 
                                alt={course.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop";
                                }}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
                                <PlayCircle className="w-16 h-16 text-primary group-hover:text-primary/80 transition-colors duration-300" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center">
                              <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                whileHover={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.3 }}
                                className="bg-white/90 rounded-full p-3 shadow-lg"
                              >
                                <PlayCircle className="w-8 h-8 text-primary" />
                              </motion.div>
                            </div>
                          </div>
                          {progress?.certificateIssued && (
                            <Badge className="absolute top-3 right-3 bg-green-500 text-white shadow-sm">
                              <Medal className="w-3 h-3 mr-1" />
                              Completed
                            </Badge>
                          )}
                          <div className="absolute top-3 left-3">
                            <Badge variant="outline" className="bg-white/90 capitalize font-medium">
                              {course.level}
                            </Badge>
                          </div>
                        </div>

                        <CardHeader className="pb-3">
                          <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors duration-300">
                            {course.title}
                          </CardTitle>
                          <CardDescription className="line-clamp-2 leading-relaxed">
                            {course.description}
                          </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-4">
                          <div className="flex items-center justify-between text-sm text-muted-foreground">
                            <div className="flex items-center">
                              <Clock className="mr-1 h-4 w-4" />
                              {Math.round((course.duration || 0) / 60)}h {(course.duration || 0) % 60}m
                            </div>
                            <div className="flex items-center">
                              <Users className="mr-1 h-4 w-4" />
                              Enrolled
                            </div>
                          </div>

                          {progress && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span className="font-medium">Progress</span>
                                <span className="text-primary font-semibold">{Math.round(progressPercentage)}%</span>
                              </div>
                              <Progress value={progressPercentage} className="h-2" />
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-border/30">
                            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-medium">
                              {course.category}
                            </Badge>
                            <Button size="sm" variant="ghost" className="text-primary hover:text-primary/80 hover:bg-primary/10 transition-all duration-300">
                              Continue <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}