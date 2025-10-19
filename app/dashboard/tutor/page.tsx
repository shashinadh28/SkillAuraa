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
import { ProfileCompletionBanner } from '@/components/ui/profile-completion-banner';
import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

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
  const [deletionDialogOpen, setDeletionDialogOpen] = useState(false);
  const [selectedCourseForDeletion, setSelectedCourseForDeletion] = useState<Course | null>(null);
  const [deletionReason, setDeletionReason] = useState('');
  const [submittingDeletion, setSubmittingDeletion] = useState(false);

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

  const handleRequestDeletion = (course: Course) => {
    setSelectedCourseForDeletion(course);
    setDeletionReason('');
    setDeletionDialogOpen(true);
  };

  const submitDeletionRequest = async () => {
    if (!selectedCourseForDeletion || !deletionReason.trim()) {
      toast.error('Please provide a reason for deletion');
      return;
    }

    setSubmittingDeletion(true);
    try {
      const response = await fetch('/api/courses/request-deletion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: selectedCourseForDeletion.id,
          reason: deletionReason.trim(),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to submit deletion request');
      }

      toast.success('Deletion request submitted successfully. An admin will review your request.');
      setDeletionDialogOpen(false);
      setSelectedCourseForDeletion(null);
      setDeletionReason('');
      loadCourses(); // Reload to show updated status
    } catch (error: any) {
      console.error('Error submitting deletion request:', error);
      toast.error(error.message || 'Failed to submit deletion request');
    } finally {
      setSubmittingDeletion(false);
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

      <div className="p-3 sm:p-6 space-y-6 sm:space-y-8">
        {/* Header Section */}
        <motion.div 
          className="bg-white rounded-2xl p-4 sm:p-6 lg:p-8 border border-border/50 shadow-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
                className="self-center sm:self-auto"
              >
                <Avatar className="h-16 w-16 sm:h-20 sm:w-20 border-4 border-primary/20 shadow-lg">
                  <AvatarImage src={user?.avatar || `https://avatar.vercel.sh/${user?.name}`} />
                  <AvatarFallback className="text-lg sm:text-xl font-bold bg-primary/10 text-primary">
                    {user?.name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </motion.div>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-2">
                  Welcome back, <span className="text-primary">{user?.name}</span>
                </h1>
                <p className="text-sm sm:text-base lg:text-lg text-muted-foreground flex items-center justify-center sm:justify-start">
                  <Award className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-primary" />
                  Here's what's happening with your courses today
                </p>
              </div>
            </div>
            <div className="mt-6 lg:mt-0 flex flex-col sm:flex-row gap-3">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="default" sm:size="lg" asChild className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                  <Link href="/dashboard/tutor/courses/create">
                    <Plus className="mr-2 h-4 w-4 sm:h-5 sm:w-5" /> 
                    Create New Course
                  </Link>
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button size="default" sm:size="lg" variant="outline" className="w-full sm:w-auto border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all duration-300">
                  <BarChart3 className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Analytics
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Enhanced Stats Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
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
          className="bg-white rounded-2xl border border-border/50 shadow-sm overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="p-4 sm:p-6 border-b border-border/50">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold flex items-center">
                  <Target className="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-primary" />
                  Your Courses
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Manage and track the performance of your courses
                </p>
              </div>
              <motion.div whileHover={{ scale: 1.02 }}>
                <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                  <Settings className="w-4 h-4 mr-2" />
                  Manage All
                </Button>
              </motion.div>
            </div>
          </div>

          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
            <div className="px-4 sm:px-6 pt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="published" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm">
                  <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Published</span>
                </TabsTrigger>
                <TabsTrigger value="draft" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm">
                  <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Draft</span>
                </TabsTrigger>
                <TabsTrigger value="archived" className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Archived</span>
                </TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="published" className="p-4 sm:p-6">
              <CourseList 
          courses={filteredCourses} 
          onStatusChange={handleStatusChange}
          onRequestDeletion={handleRequestDeletion}
        />
            </TabsContent>
            <TabsContent value="draft" className="p-4 sm:p-6">
              <CourseList 
                courses={filteredCourses} 
                onStatusChange={handleStatusChange}
                onRequestDeletion={handleRequestDeletion}
              />
            </TabsContent>
            <TabsContent value="archived" className="p-4 sm:p-6">
              <CourseList 
                courses={filteredCourses} 
                onStatusChange={handleStatusChange}
                onRequestDeletion={handleRequestDeletion}
              />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Course Deletion Request Dialog */}
      <Dialog open={deletionDialogOpen} onOpenChange={setDeletionDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Request Course Deletion</DialogTitle>
            <DialogDescription>
              Submit a request to delete "{selectedCourseForDeletion?.title}". 
              An admin will review your request before the course and its videos are permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="deletion-reason">Reason for Deletion *</Label>
              <Textarea
                id="deletion-reason"
                placeholder="Please explain why you want to delete this course..."
                value={deletionReason}
                onChange={(e) => setDeletionReason(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <div className="w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">!</span>
                </div>
                <div className="text-sm text-yellow-800">
                  <p className="font-medium mb-1">Important:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>This action cannot be undone once approved</li>
                    <li>All course videos will be deleted from Bunny.net</li>
                    <li>Student enrollments and progress will be removed</li>
                    <li>Course reviews and ratings will be deleted</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDeletionDialogOpen(false)}
              disabled={submittingDeletion}
            >
              Cancel
            </Button>
            <Button 
              onClick={submitDeletionRequest}
              disabled={submittingDeletion || !deletionReason.trim()}
              className="bg-red-600 hover:bg-red-700"
            >
              {submittingDeletion ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    green: 'bg-green-50 border-green-200 text-green-600',
    yellow: 'bg-yellow-50 border-yellow-200 text-yellow-600',
    purple: 'bg-purple-50 border-purple-200 text-purple-600'
  };

  const iconBgClasses = {
    blue: 'bg-blue-100',
    green: 'bg-green-100',
    yellow: 'bg-yellow-100',
    purple: 'bg-purple-100'
  };

  const textColors = {
    blue: 'text-blue-900',
    green: 'text-green-900',
    yellow: 'text-yellow-900',
    purple: 'text-purple-900'
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="bg-white border border-border/50 hover:shadow-lg transition-all duration-300 group">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <motion.div 
              className={`${iconBgClasses[color]} p-2 sm:p-3 rounded-xl ${colorClasses[color]} group-hover:scale-110 transition-transform duration-300`}
              whileHover={{ rotate: 5 }}
            >
              {icon}
            </motion.div>
            {trend && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-medium text-xs">
                <TrendingUp className="w-3 h-3 mr-1" />
                {trend}
              </Badge>
            )}
          </div>
          <div>
            <p className="text-muted-foreground font-medium text-xs sm:text-sm uppercase tracking-wide mb-1">
              {title}
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
              {value}
            </p>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {description}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CourseList({ courses, onStatusChange, onRequestDeletion }: { courses: Course[], onStatusChange: (courseId: string, newStatus: CourseStatus) => void, onRequestDeletion?: (course: Course) => void }) {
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
    <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, index) => (
        <motion.div
          key={course.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
          whileHover={{ y: -5 }}
        >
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
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Play className="w-12 h-12 sm:w-16 sm:h-16 text-primary group-hover:text-primary/80 transition-colors duration-300" />
                    </motion.div>
                  </div>
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    whileHover={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="bg-white/90 rounded-full p-2 sm:p-3 shadow-lg"
                  >
                    <Play className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
                  </motion.div>
                </div>
              </div>
              <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
                <Badge 
                  className={`text-xs ${
                    course.status === 'published' || course.status === 'approved'
                      ? 'bg-green-500 text-white shadow-sm' 
                      : course.status === 'draft'
                      ? 'bg-yellow-500 text-white shadow-sm'
                      : course.status === 'pending'
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'bg-gray-500 text-white shadow-sm'
                  }`}
                >
                  {course.status}
                </Badge>
              </div>
              <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button variant="ghost" size="sm" className="bg-white/90 hover:bg-white shadow-sm p-1 sm:p-2">
                        <MoreHorizontal className="w-3 h-3 sm:w-4 sm:h-4" />
                      </Button>
                    </motion.div>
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
                    {onRequestDeletion && (
                      <DropdownMenuItem 
                        onClick={() => onRequestDeletion(course)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Request Deletion
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <CardHeader className="pb-3 p-4 sm:p-6">
              <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors duration-300 text-sm sm:text-base">
                {course.title}
              </CardTitle>
              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                {course.description}
              </p>
            </CardHeader>

            <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center text-muted-foreground">
                  <Users className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                  {course.enrolledStudents || 0} students
                </div>
                <div className="flex items-center text-muted-foreground">
                  <Star className="mr-1 h-3 w-3 sm:h-4 sm:w-4 fill-current text-yellow-400" />
                  {course.rating || 0}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-muted-foreground">Revenue</span>
                <span className="font-bold text-foreground">
                  ₹{((course.price || 0) * (course.enrolledStudents || 0)).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/30">
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 font-medium text-xs">
                  {course.category}
                </Badge>
                <div className="text-lg sm:text-2xl font-bold text-foreground">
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