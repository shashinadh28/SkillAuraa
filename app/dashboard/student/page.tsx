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
// import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Clock,
  Medal,
  Search,
  Filter,
  GraduationCap
} from 'lucide-react';
import Link from 'next/link';
import { AnnouncementBanner } from '@/components/ui/announcement-banner';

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
      setLoading(true);
      const enrolledCourses = await getEnrolledCourses(user!.id);
      
      // Fetch progress for each course
      const progressPromises = enrolledCourses.map(async (course) => {
        const progress = await getCourseProgress(user!.id, course.id);
        return [course.id, progress];
      });
      
      const progressResults = await Promise.all(progressPromises);
      const progressMap = Object.fromEntries(progressResults);
      
      setCourses(enrolledCourses);
      setCoursesProgress(progressMap);
    } catch (error) {
      console.error('Error loading courses:', error);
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

  if (loading) {
    return <div>Loading...</div>;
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
            Continue your learning journey
          </p>
        </div>
        <Button asChild>
          <Link href="/courses">
            <BookOpen className="mr-2 h-4 w-4" /> Browse Courses
          </Link>
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search your courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <div className="flex gap-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="programming">Programming</SelectItem>
              <SelectItem value="design">Design</SelectItem>
              <SelectItem value="business">Business</SelectItem>
              {/* Add more categories */}
            </SelectContent>
          </Select>
          <Select value={selectedLevel} onValueChange={setSelectedLevel}>
            <SelectTrigger className="w-[180px]">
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

      {/* Course Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredCourses.map((course) => (
          <Link key={course.id} href={`/dashboard/student/courses/${course.id}`}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
              <CardHeader>
                <CardTitle>{course.title}</CardTitle>
                <CardDescription>{course.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="mr-1 h-4 w-4" />
                      {course.duration} mins
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <GraduationCap className="mr-1 h-4 w-4" />
                      {course.level}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span className="text-primary">
                        {Math.round(coursesProgress[course.id]?.overallProgress || 0)}%
                      </span>
                    </div>
                    {/* <Progress 
                      value={coursesProgress[course.id]?.overallProgress || 0} 
                      className="h-2" 
                    /> */}
                  </div>

                  {coursesProgress[course.id]?.certificateUrl && (
                    <div className="flex items-center text-primary">
                      <Medal className="mr-2 h-4 w-4" />
                      Certificate Earned
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No courses found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search or filters to find what you're looking for.
          </p>
        </div>
      )}
    </div>
  );
}