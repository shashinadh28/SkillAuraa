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
  Pencil
} from 'lucide-react';
import Link from 'next/link';
import { Tabs, TabList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AnnouncementBanner } from '@/components/ui/announcement-banner';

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
    <div className="p-6 space-y-6">
      {announcements.length > 0 && (
        <AnnouncementBanner
          announcement={announcements[currentAnnouncementIndex]}
          onDismiss={handleDismissAnnouncement}
        />
      )}

      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground">
            Here's what's happening with your courses today.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/tutor/courses/create">
            <Plus className="mr-2 h-4 w-4" /> Create New Course
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Courses"
          value={stats.totalCourses}
          description="Active courses"
          icon={<BookOpen className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Total Students"
          value={stats.totalStudents}
          description="Enrolled students"
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toFixed(2)}`}
          description="Lifetime earnings"
          icon={<DollarSign className="h-4 w-4 text-primary" />}
        />
        <StatsCard
          title="Average Rating"
          value={stats.averageRating.toFixed(1)}
          description="Course ratings"
          icon={<Star className="h-4 w-4 text-primary" />}
        />
      </div>

      <div>
        <h2 className="text-xl font-bold">Your Courses</h2>
        <p className="text-muted-foreground">
          Manage the status of your courses below.
        </p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabList>
          <TabsTrigger value="published">Published</TabsTrigger>
          <TabsTrigger value="draft">Draft</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabList>
        <TabsContent value="published">
          <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
        </TabsContent>
        <TabsContent value="draft">
          <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
        </TabsContent>
        <TabsContent value="archived">
          <CourseList courses={filteredCourses} onStatusChange={handleStatusChange} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatsCard({ 
  title, 
  value, 
  description, 
  icon 
}: { 
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}

function CourseList({ courses, onStatusChange }: { courses: Course[], onStatusChange: (courseId: string, newStatus: CourseStatus) => void }) {
  if (courses.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No courses found in this category.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {courses.map(course => (
        <div key={course.id} className="flex justify-between items-center p-4 border rounded-lg">
          <div className="flex-1">
            <h3 className="text-lg font-semibold">{course.title}</h3>
            <p className="text-muted-foreground">{course.description}</p>
            {course.status === 'approved' && (
              <Badge className="bg-green-100 text-green-800 border-green-300 mt-2">
                Approved by admin
              </Badge>
            )}
            {course.status === 'pending' && (
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-300 mt-2">
                Pending approval
              </Badge>
            )}
          </div>
          <div className="flex space-x-2">
            {course.status !== 'pending' && course.status !== 'approved' && (
              <>
                <Button variant="outline" onClick={() => onStatusChange(course.id, 'published')}>Publish</Button>
                <Button variant="outline" onClick={() => onStatusChange(course.id, 'draft')}>Draft</Button>
                <Button variant="outline" onClick={() => onStatusChange(course.id, 'archived')}>Archive</Button>
              </>
            )}
            {course.status === 'approved' && (
              <Button variant="outline" onClick={() => onStatusChange(course.id, 'published')}>
                Make Public
              </Button>
            )}
            <Button asChild>
              <Link href={`/dashboard/tutor/courses/${course.id}/edit`}>
                <Pencil className="mr-2 h-4 w-4" /> Edit
              </Link>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-[250px]" />
        <Skeleton className="h-4 w-[450px]" />
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array(4).fill(0).map((_, i) => (
          <Card key={i}>
            <CardHeader className="space-y-0 pb-2">
              <Skeleton className="h-4 w-[100px]" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-7 w-[60px] mb-2" />
              <Skeleton className="h-3 w-[100px]" />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        <Skeleton className="h-7 w-[150px]" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array(6).fill(0).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-[200px] mb-2" />
                <Skeleton className="h-4 w-[300px]" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}