"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useModules } from '@/hooks/use-modules';
import { Course, Module } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
// import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  BookOpen,
  Clock,
  Users,
  Star,
  CheckCircle,
  PlayCircle,
  FileText,
  FileQuestion
} from 'lucide-react';
import Image from 'next/image';

export default function CourseDetailsPage({ params }: { params: { courseId: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getCourse, enrollInCourse, getCourseProgress } = useCourses();
  const { getModules } = useModules();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    loadCourseData();
  }, [params.courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      console.log("Loading course data for ID:", params.courseId);
      
      // First try to get the course data
      const courseData = await getCourse(params.courseId);
      setCourse(courseData);
      
      // Then try to get the modules
      try {
        const moduleData = await getModules(params.courseId);
        setModules(moduleData);
      } catch (moduleError) {
        console.error("Error loading modules:", moduleError);
        // Set empty modules array but don't fail the whole load
        setModules([]);
      }

      // Try to get progress data if user is logged in
      if (user) {
        try {
          const progressData = await getCourseProgress(user.id, params.courseId);
          if (progressData) {
            setProgress(progressData.overallProgress);
          }
        } catch (progressError) {
          console.error("Error loading progress:", progressError);
          // Don't fail if we can't get progress
        }
      }
    } catch (error) {
      console.error("Error loading course data:", error);
      toast.error('Failed to load course data');
      router.push('/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      setEnrolling(true);
      await enrollInCourse(user.id, params.courseId);
      toast.success('Successfully enrolled in course');
      router.push(`/dashboard/student/courses/${params.courseId}`);
    } catch (error) {
      toast.error('Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading || !course) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Course Info */}
          <div className="md:col-span-2 space-y-8">
            <div className="bg-white rounded-lg shadow-sm p-8">
              <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
              <p className="text-muted-foreground mb-6">{course.description}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <span>{course.duration} mins</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <span>{course.enrolledStudents} students</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-400" />
                  <span>{course.rating}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5 text-muted-foreground" />
                  <span>{modules.length} modules</span>
                </div>
              </div>

              <Tabs defaultValue="curriculum">
                <TabsList>
                  <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                </TabsList>

                <TabsContent value="curriculum" className="space-y-4">
                  {modules.map((module, index) => (
                    <Card key={module.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                          <span>Module {index + 1}:</span>
                          <span>{module.title}</span>
                        </CardTitle>
                        <CardDescription>{module.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {module.contents?.map((content) => (
                            <li key={content.id} className="flex items-center space-x-2">
                              {content.type === 'video' && <PlayCircle className="h-4 w-4" />}
                              {content.type === 'text' && <FileText className="h-4 w-4" />}
                              {content.type === 'quiz' && <FileQuestion className="h-4 w-4" />}
                              <span>{content.title}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="overview">
                  <Card>
                    <CardHeader>
                      <CardTitle>What you'll learn</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2">
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Comprehensive understanding of {course.title}</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Practical skills through hands-on projects</span>
                        </li>
                        <li className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Industry-relevant knowledge and best practices</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Enrollment Card */}
          <div className="space-y-4">
            <Card className="sticky top-4">
              <CardHeader>
                <div className="aspect-video relative rounded-lg overflow-hidden">
                  <Image
                    src={course.thumbnail}
                    alt={course.title}
                    fill
                    className="object-cover"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">
                    {course.price === 0 ? 'Free' : `${course.price}`}
                  </span>
                </div>

                {progress > 0 ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{progress}%</span>
                    </div>
                    {/* <Progress value={progress} className="h-2" /> */}
                    <Button
                      className="w-full"
                      onClick={() => router.push(`/dashboard/student/courses/${course.id}`)}
                    >
                      Continue Learning
                    </Button>
                  </div>
                ) : (
                  <Button
                    className="w-full"
                    onClick={handleEnroll}
                    disabled={enrolling}
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </Button>
                )}

                <div className="text-sm text-muted-foreground">
                  <p>This course includes:</p>
                  <ul className="space-y-2 mt-2">
                    <li className="flex items-center space-x-2">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration} minutes of content</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <FileText className="h-4 w-4" />
                      <span>Downloadable resources</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4" />
                      <span>Certificate of completion</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}