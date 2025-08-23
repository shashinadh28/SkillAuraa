"use client";

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useModules } from '@/hooks/use-modules';
import { Course, CourseProgress, Module, ModuleContent } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
  FileQuestion,
  Download,
  ChevronRight,
  LockIcon,
  Medal
} from 'lucide-react';
import Image from 'next/image';
import { BunnyVideoPlayer } from '@/components/BunnyVideoPlayer';
import { ReliableVideoPlayer } from '@/components/ReliableVideoPlayer';
// import { Progress } from '@/components/ui/progress';

export default function CoursePage({ params }: { params: { courseId: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getCourse, enrollInCourse, getCourseProgress, updateCourseProgress, generateCertificate, getEnrolledCourses } = useCourses();
  const { getModules } = useModules();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [currentContent, setCurrentContent] = useState<ModuleContent | null>(null);
  const [progress, setProgress] = useState<CourseProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (user) {
      loadCourseData();
    }
  }, [params.courseId, user]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const courseData = await getCourse(params.courseId);

      if (!courseData) {
        toast.error('Course not found');
        router.push('/dashboard/student/courses');
        return;
      }

      const moduleData = await getModules(params.courseId);

      setCourse(courseData);
      setModules(moduleData);

      if (user) {
        // First check if user is enrolled in this course
        const enrolledCourses = await getEnrolledCourses(user.id);
        const enrolled = enrolledCourses.some(course => course.id === params.courseId);
        setIsEnrolled(enrolled);

        if (enrolled) {
          // Only fetch progress data if user is enrolled
          const progressData = await getCourseProgress(user.id, params.courseId);
          setProgress(progressData);

          // Set initial content if not already set
          if (!currentModule && moduleData.length > 0) {
            const firstModule = moduleData[0];
            setCurrentModule(firstModule);
            if (firstModule.contents?.length > 0) {
              setCurrentContent(firstModule.contents[0]);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error loading course data:', error);
      toast.error('Failed to load course data');
      router.push('/dashboard/student/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!user || !currentContent || !currentModule || !progress) return;

    try {
      const updatedCompletedContents = [...progress.completedContents, currentContent.id];
      const isModuleComplete = currentModule.contents?.every(
        content => updatedCompletedContents.includes(content.id)
      );

      let updatedCompletedModules = [...progress.completedModules];
      if (isModuleComplete && !updatedCompletedModules.includes(currentModule.id)) {
        updatedCompletedModules.push(currentModule.id);
      }

      // Calculate overall progress
      const totalContents = modules.reduce(
        (sum, module) => sum + (module.contents?.length || 0),
        0
      );
      const overallProgress = (updatedCompletedContents.length / totalContents) * 100;

      await updateCourseProgress(user.id, params.courseId, {
        completedContents: updatedCompletedContents,
        completedModules: updatedCompletedModules,
        overallProgress,
      });

      // Refresh progress data
      const newProgress = await getCourseProgress(user.id, params.courseId);
      setProgress(newProgress);

      toast.success('Progress saved!');

      // If module is complete, show success message
      if (isModuleComplete) {
        toast.success('Module completed! 🎉');
      }

      // If course is complete, generate certificate
      if (overallProgress === 100 && !progress.certificateIssued) {
        const certificateUrl = await generateCertificate(user.id, params.courseId);
        toast.success('Congratulations! You\'ve completed the course! 🎓');
      }
    } catch (error) {
      toast.error('Failed to save progress');
    }
  };

  const isContentComplete = useCallback((contentId: string) => {
    return progress?.completedContents.includes(contentId) || false;
  }, [progress?.completedContents]);

  const isModuleComplete = useCallback((moduleId: string) => {
    return progress?.completedModules.includes(moduleId) || false;
  }, [progress?.completedModules]);

  const isModuleUnlocked = useCallback((moduleIndex: number) => {
    if (moduleIndex === 0) return true;
    return isModuleComplete(modules[moduleIndex - 1].id);
  }, [isModuleComplete, modules]);

  const handleEnroll = async () => {
    if (!user) {
      router.push('/login');
      return;
    }

    try {
      setEnrolling(true);
      await enrollInCourse(user.id, params.courseId);
      toast.success('Successfully enrolled in course');
      setIsEnrolled(true);
      loadCourseData(); // Reload data to show learning interface
    } catch (error) {
      toast.error('Failed to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded animate-pulse w-2/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="col-span-2">
              <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
            </div>
            <div>
              <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        {isEnrolled ? (
          // Learning Interface
          <div className="grid gap-8 lg:grid-cols-4">
            {/* Course Navigation */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Course Content</CardTitle>
                  {progress && (
                    <div className="text-sm text-muted-foreground space-y-2">
                      <div className="flex justify-between">
                        <span>Progress</span>
                        <span>{Math.round(progress.overallProgress)}%</span>
                      </div>
                      {/* <Progress value={progress.overallProgress} className="h-2" /> */}
                    </div>
                  )}
                </CardHeader>
                <CardContent className="p-0">
                  <nav className="divide-y">
                    {modules.map((module, moduleIndex) => (
                      <div key={module.id} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium flex items-center">
                            {isModuleComplete(module.id) ? (
                              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                            ) : isModuleUnlocked(moduleIndex) ? (
                              <ChevronRight className="h-4 w-4 mr-2" />
                            ) : (
                              <LockIcon className="h-4 w-4 text-gray-400 mr-2" />
                            )}
                            {module.title}
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {module.contents?.map((content) => (
                            <Button
                              key={content.id}
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={() => {
                                if (isModuleUnlocked(moduleIndex)) {
                                  setCurrentModule(module);
                                  setCurrentContent(content);
                                } else {
                                  toast.error('Complete previous module first');
                                }
                              }}
                              disabled={!isModuleUnlocked(moduleIndex)}
                            >
                              {content.type === 'video' && <PlayCircle className="h-4 w-4 mr-2" />}
                              {content.type === 'text' && <FileText className="h-4 w-4 mr-2" />}
                              {content.type === 'quiz' && <FileQuestion className="h-4 w-4 mr-2" />}
                              <span className="truncate">{content.title}</span>
                              {isContentComplete(content.id) && (
                                <CheckCircle className="h-4 w-4 text-green-500 ml-2" />
                              )}
                            </Button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </nav>
                </CardContent>
              </Card>

              {progress?.certificateIssued && (
                <Card className="mt-4">
                  <CardContent className="pt-6">
                    <Button className="w-full" asChild>
                      <a href={progress.certificateUrl} download>
                        <Medal className="mr-2 h-4 w-4" />
                        Download Certificate
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Content Viewer */}
            <div className="lg:col-span-3">
              <Card className="min-h-[600px]">
                <CardHeader>
                  <CardTitle>{currentContent?.title}</CardTitle>
                  {currentModule && (
                    <CardDescription>{currentModule.title}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  {currentContent?.type === 'video' && (
                    <div className="aspect-video">
                      {/* Use the most reliable video player */}
                      <ReliableVideoPlayer
                        videoId={currentContent.assetId || currentContent.content || ''}
                        title={currentContent.title}
                        className="w-full h-full rounded-lg"
                      />
                    </div>
                  )}

                  {currentContent?.type === 'text' && (
                    <div className="prose max-w-none">
                      <div dangerouslySetInnerHTML={{ __html: currentContent.content }} />
                    </div>
                  )}

                  {currentContent?.type === 'quiz' && (
                    <div className="text-center py-8">
                      <h3 className="text-xl font-semibold mb-4">Ready to take the quiz?</h3>
                      <Button
                        onClick={() => router.push(`${params.courseId}/quiz/${currentModule?.id}/${currentContent.id}`)}
                      >
                        Start Quiz
                      </Button>
                    </div>
                  )}

                  {currentContent && !isContentComplete(currentContent.id) && (
                    <div className="mt-6 flex justify-end">
                      <Button onClick={handleMarkComplete}>
                        Mark as Complete
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          // Course Details Interface
          <div className="grid gap-8 md:grid-cols-3">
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
                      {course.price === 0 ? 'Free' : `₹${course.price}`}
                    </span>
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleEnroll}
                    disabled={enrolling}
                  >
                    {enrolling ? 'Enrolling...' : 'Enroll Now'}
                  </Button>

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
        )}
      </div>
    </div>
  );
}