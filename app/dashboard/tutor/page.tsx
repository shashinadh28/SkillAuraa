"use client"
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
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

export default function TutorDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { getTutorCourses, loading, updateCourse } = useCourses();
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedTab, setSelectedTab] = useState('published');

  useEffect(() => {
    if (user?.id) {
      loadCourses();
    }
  }, [user]);

  const loadCourses = async () => {
    if (user?.id) {
      try {
        const tutorCourses = await getTutorCourses(user.id);
        setCourses(tutorCourses);
      } catch (error) {
        console.error('Error loading courses:', error);
      }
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

  const filteredCourses = courses.filter(course => course.status === selectedTab);

  const stats = {
    totalCourses: courses.length,
    totalStudents: courses.reduce((acc, course) => acc + course.enrolledStudents, 0),
    totalRevenue: courses.reduce((acc, course) => acc + (course.price * course.enrolledStudents), 0),
    averageRating: courses.reduce((acc, course) => acc + course.rating, 0) / courses.length || 0,
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="p-6 space-y-6">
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
          value={`$${stats.totalRevenue.toFixed(2)}`}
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
  return (
    <div className="space-y-4">
      {courses.map(course => (
        <div key={course.id} className="flex justify-between items-center p-4 border rounded-lg">
          <div>
            <h3 className="text-lg font-semibold">{course.title}</h3>
            <p className="text-muted-foreground">{course.description}</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => onStatusChange(course.id, 'published')}>Publish</Button>
            <Button variant="outline" onClick={() => onStatusChange(course.id, 'draft')}>Draft</Button>
            <Button variant="outline" onClick={() => onStatusChange(course.id, 'archived')}>Archive</Button>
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