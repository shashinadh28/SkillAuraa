"use client"

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useAnnouncements, Announcement } from '@/hooks/use-announcements';
import { Course, CourseStatus } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BookOpen, 
  Users, 
  DollarSign,
  Star,
  Plus, 
  Pencil,
  Eye,
  TrendingUp,
  Award,
  Calendar,
  BarChart3,
  Settings,
  Clock,
  Play,
  Edit,
  Trash2,
  MoreHorizontal,
  Target,
  Zap
} from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AnnouncementBanner } from '@/components/ui/announcement-banner';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function TutorDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { getTutorCourses, loading, updateCourse } = useCourses();
  const { getAnnouncementsForUser } = useAnnouncements();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedTab, setSelectedTab] = useState('published');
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
    if (user?.id) {
      try {
        const tutorCourses = await getTutorCourses(user.id);
        console.log("Fetched courses:", tutorCourses);
        setCourses(tutorCourses);
      } catch (error) {
        console.error('Error loading courses:', error);
      }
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

  const handleStatusChange = async (courseId: string, newStatus: CourseStatus) => {
    try {
      await updateCourse(courseId, { status: newStatus });
      loadCourses();
    } catch (error) {
      console.error('Error updating course status:', error);
    }
  };

  const filteredCourses = courses.filter(course => {
    if (selectedTab === 'published') {
      return course.status === 'published' || course.status === 'approved';
    } else {
      return course.status === selectedTab;
    }
  });

  const stats = {
    totalCourses: courses.length,
    totalStudents: courses.reduce((acc, course) => acc + (course.enrolledStudents || 0), 0),
    totalRevenue: courses.reduce((acc, course) => acc + ((course.price || 0) * (course.enrolledStudents || 0)), 0),
    averageRating: courses.length > 0 
      ? courses.reduce((acc, course) => acc + (course.rating || 0), 0) / courses.length 
      : 0,
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50/30">
      {/* Announcements */}
      {announcements.length > 0 && (
        <div className="p-6 pb-0">
          <AnnouncementBanner
            announcement={announcements[currentAnnouncementIndex]}
            onDismiss={handleDismissAnnouncement}
          />
        </div>
      )}

      <div className="p-6 space-y-8">
        {/* Header Section */}
        <motion.div 
          className="bg-gradient-to-r from-purple-500/10 via-pink-50 to-orange-50 rounded-3xl p-8 border border-purple-200/50"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center space-x-6">
              <Avatar className="h-20 w-20 border-4 border-white shadow-lg">
                <AvatarImage src={user?.avatar || `https://avatar.vercel.sh/${user?.name}`} />
                <AvatarFallback className="text-xl font-bold bg-purple-100 text-purple-700">
                  {user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-4xl font-bold text-foreground mb-2">
                  Welcome back, <span className="text-purple-600">{user?.name}</span>
                </h1>
                <p className="text-lg text-muted-foreground flex items-center">
                  <Award className="w-5 h-5 mr-2 text-purple-600" />
                  Here's what's happening with your courses today
                </p>
              </div>
            </div>
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3">
              <Button size="lg" asChild className="bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700">
                <Link href="/dashboard/tutor/courses/create">
                  <Plus className="mr-2 h-5 w-5" /> 
                  Create New Course
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="border-purple-200 text-purple-600 hover:bg-purple-50">
                <BarChart3 className="mr-2 h-5 w-5" />
                Analytics
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <StatsCard
            title="Total Courses"
            value={stats.totalCourses}
            description="Active courses"
            icon={<BookOpen className="h-6 w-6" />}
            color="blue"
            trend="+12%"
          />
          <StatsCard
            title="Total Students"
            value={stats.totalStudents}
            description="Enrolled students"
            icon={<Users className="h-6 w-6" />}
            color="green"
            trend="+23%"
          />
          <StatsCard
            title="Total Revenue"
            value={`₹${stats.totalRevenue.toFixed(2)}`}
            description="Lifetime earnings"
            icon={<DollarSign className="h-6 w-6" />}
            color="yellow"
            trend="+18%"
          />
          <StatsCard
            title="Average Rating"
            value={stats.averageRating.toFixed(1)}
            description="Course ratings"
            icon={<Star className="h-6 w-6" />}
            color="purple"
            trend="+0.2"
          />
        </motion.div>

        {/* Course Management Section */}
        <motion.div 
          className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="p-6 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold flex items-center">
                  <Target className="w-6 h-6 mr-2 text-purple-600" />
                  Your Courses
                </h2>
                <p className="text-muted-foreground">
                  Manage and track the performance of your courses
                </p>
              </div>
              <Button variant="ghost" size="sm" className="text-purple-600">
                <Settings className="w-4 h-4 mr-2" />
                Manage All
              </Button>
            </div>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <div className="px-6 pt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="published" className="flex items-center space-x-2">
                  <Zap className="w-4 h-4" />
                  <span>Published</span>
                </TabsTrigger>
                <TabsTrigger value="draft" className="flex items-center space-x-2">
                  <Edit className="w-4 h-4" />
                  <span>Draft</span>
                </TabsTrigger>
                <TabsTrigger value="archived" className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Archived</span>
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="published" className="p-6">
              <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
            </TabsContent>
            <TabsContent value="draft" className="p-6">
              <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
            </TabsContent>
            <TabsContent value="archived" className="p-6">
              <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  description, 
  icon,
  color,
  trend
}: { 
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'yellow' | 'purple';
  trend?: string;
}) {
  const colorClasses = {
    blue: 'from-blue-50 to-blue-100 border-blue-200 text-blue-600 bg-blue-200',
    green: 'from-green-50 to-green-100 border-green-200 text-green-600 bg-green-200',
    yellow: 'from-yellow-50 to-yellow-100 border-yellow-200 text-yellow-600 bg-yellow-200',
    purple: 'from-purple-50 to-purple-100 border-purple-200 text-purple-600 bg-purple-200'
  };

  const textColors = {
    blue: 'text-blue-900',
    green: 'text-green-900',
    yellow: 'text-yellow-900',
    purple: 'text-purple-900'
  };

  return (
    <Card className={`bg-gradient-to-br ${colorClasses[color]} hover:shadow-lg transition-all duration-300`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`${colorClasses[color].split(' ').pop()} p-3 rounded-xl`}>
            {icon}
          </div>
          {trend && (
            <Badge variant="outline" className={`${colorClasses[color].split(' ')[2]} border-current`}>
              <TrendingUp className="w-3 h-3 mr-1" />
              {trend}
            </Badge>
          )}
        </div>
        <div>
          <p className={`${colorClasses[color].split(' ')[2]} font-medium text-sm uppercase tracking-wide`}>
            {title}
          </p>
          <p className={`text-3xl font-bold ${textColors[color]} mb-1`}>
            {value}
          </p>
          <p className={`${colorClasses[color].split(' ')[2]} text-sm`}>
            {description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function CourseList({ courses, onStatusChange }: { courses: Course[], onStatusChange: (courseId: string, newStatus: CourseStatus) => void }) {
  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold text-foreground mb-2">No courses found</h3>
        <p className="text-muted-foreground mb-6">
          Create your first course to start teaching and earning.
        </p>
        <Button asChild>
          <Link href="/dashboard/tutor/courses/create">
            <Plus className="mr-2 h-4 w-4" />
            Create New Course
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, index) => (
        <motion.div
          key={course.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
        >
          <Card className="group hover:shadow-xl transition-all duration-300 cursor-pointer border-border/50 overflow-hidden h-full">
            <div className="relative">
              <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                <Play className="w-16 h-16 text-purple-400 group-hover:text-purple-600 transition-colors duration-300" />
              </div>
              <div className="absolute top-3 left-3">
                <Badge 
                  variant={course.status === 'published' ? 'default' : 'secondary'}
                  className={
                    course.status === 'published' 
                      ? 'bg-green-500 text-white' 
                      : course.status === 'draft'
                      ? 'bg-yellow-500 text-white'
                      : 'bg-gray-500 text-white'
                  }
                >
                  {course.status}
                </Badge>
              </div>
              <div className="absolute top-3 right-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="bg-white/90 hover:bg-white">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem asChild>
                      <Link href={`/dashboard/tutor/courses/${course.id}/edit`}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Course
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/courses/${course.id}`}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Course
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => onStatusChange(course.id, course.status === 'published' ? 'archived' : 'published')}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      {course.status === 'published' ? 'Archive' : 'Publish'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <CardHeader className="pb-3">
              <CardTitle className="line-clamp-2 group-hover:text-purple-600 transition-colors">
                {course.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {course.description}
              </p>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center text-muted-foreground">
                  <Users className="mr-1 h-4 w-4" />
                  {course.enrolledStudents || 0} students
                </div>
                <div className="flex items-center text-muted-foreground">
                  <Star className="mr-1 h-4 w-4 fill-current text-yellow-400" />
                  {course.rating || 0}
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-muted-foreground">Revenue</span>
                <span className="font-bold text-foreground">
                  ₹{((course.price || 0) * (course.enrolledStudents || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Badge variant="outline" className="text-purple-600 border-purple-200">
                  {course.category}
                </Badge>
                <div className="text-2xl font-bold text-foreground">
                  ₹{course.price || 0}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center space-x-4 mb-8">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div>
          <Skeleton className="h-8 w-[300px] mb-2" />
          <Skeleton className="h-4 w-[250px]" />
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
      
      <div className="space-y-4">
        <Skeleton className="h-8 w-[200px]" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}