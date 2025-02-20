"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useModules } from '@/hooks/use-modules';
import { useQuizzes } from '@/hooks/use-quizzes';
import { Course, Module, ModuleContent, Quiz } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  PlayCircle,
  FileText,
  FileQuestion,
  Download,
  CheckCircle
} from 'lucide-react';

export default function CourseLearningPage({ params }: { params: { courseId: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getCourse, getCourseProgress, updateCourseProgress, generateCertificate } = useCourses();
  const { getModules } = useModules();
  const { getQuiz, submitQuizAttempt } = useQuizzes();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [currentContent, setCurrentContent] = useState<ModuleContent | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [completedContents, setCompletedContents] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourseData();
  }, [params.courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      const courseData = await getCourse(params.courseId);
      const moduleData = await getModules(params.courseId);
      
      setCourse(courseData);
      setModules(moduleData);

      if (moduleData.length > 0) {
        setCurrentModule(moduleData[0]);
        if (moduleData[0].contents?.length > 0) {
          setCurrentContent(moduleData[0].contents[0]);
        }
      }

      if (user) {
        const progressData = await getCourseProgress(user.id, params.courseId);
        if (progressData) {
          setProgress(progressData.overallProgress);
          setCompletedContents(progressData.completedContents);
        }
      }
    } catch (error) {
      toast.error('Failed to load course data');
      router.push('/dashboard/student/courses');
    } finally {
      setLoading(false);
    }
  };

  const handleContentComplete = async () => {
    if (!user || !currentContent) return;

    try {
      const newCompletedContents = [...completedContents, currentContent.id];
      const totalContents = modules.reduce((sum, module) => 
        sum + (module.contents?.length || 0), 0);
      const newProgress = Math.round((newCompletedContents.length / totalContents) * 100);

      await updateCourseProgress(user.id, params.courseId, {
        completedContents: newCompletedContents,
        overallProgress: newProgress,
      });

      setCompletedContents(newCompletedContents);
      setProgress(newProgress);

      toast.success('Progress updated');

      // If all content is completed, show certificate option
      if (newProgress === 100) {
        const certificateUrl = await generateCertificate(user.id, params.courseId);
        toast.success('Congratulations! You can now download your certificate.');
      }
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  const handleQuizSubmit = async (answers: { questionId: string; selectedAnswers: number[]; }[]) => {
    if (!user || !currentContent) return;

    try {
      const quiz = await getQuiz(currentContent.id);
      const result = await submitQuizAttempt(user.id, quiz.id, answers);
      
      if (result.passed) {
        await handleContentComplete();
        toast.success('Quiz completed successfully!');
      } else {
        toast.error('Quiz not passed. Please try again.');
      }

      return result;
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  if (loading || !course) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-4">
          {/* Course Content Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Course Content</CardTitle>
                <CardDescription>
                  {progress}% complete
                </CardDescription>
                <Progress value={progress} className="h-2" />
              </CardHeader>
              <CardContent className="p-0">
                <nav className="divide-y">
                  {modules.map((module) => (
                    <div key={module.id} className="p-4">
                      <h3 className="font-medium mb-2">{module.title}</h3>
                      <ul className="space-y-2">
                        {module.contents?.map((content) => (
                          <li key={content.id}>
                            <Button
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={() => {
                                setCurrentModule(module);
                                setCurrentContent(content);
                              }}
                            >
                              {content.type === 'video' && <PlayCircle className="h-4 w-4 mr-2" />}
                              {content.type === 'text' && <FileText className="h-4 w-4 mr-2" />}
                              {content.type === 'quiz' && <FileQuestion className="h-4 w-4 mr-2" />}
                              <span className="truncate">{content.title}</span>
                              {completedContents.includes(content.id) && (
                                <CheckCircle className="h-4 w-4 ml-2 text-green-500" />
                              )}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </nav>
              </CardContent>
            </Card>

            {progress === 100 && course.certificateUrl && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle>Certificate</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button className="w-full" asChild>
                    <a href={course.certificateUrl} download>
                      <Download className="mr-2 h-4 w-4" />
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
                    <video
                      src={currentContent.content}
                      controls
                      className="w-full h-full"
                      onEnded={handleContentComplete}
                    />
                  </div>
                )}

                {currentContent?.type === 'text' && (
                  <div className="prose max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: currentContent.content }} />
                    <Button
                      className="mt-4"
                      onClick={handleContentComplete}
                      disabled={completedContents.includes(currentContent.id)}
                    >
                      Mark as Complete
                    </Button>
                  </div>
                )}

                {currentContent?.type === 'quiz' && (
                  <QuizViewer
                    quizId={currentContent.id}
                    onSubmit={handleQuizSubmit}
                    completed={completedContents.includes(currentContent.id)}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

interface QuizViewerProps {
  quizId: string;
  onSubmit: (answers: { questionId: string; selectedAnswers: number[]; }[]) => Promise<any>;
  completed: boolean;
}

function QuizViewer({ quizId, onSubmit, completed }: QuizViewerProps) {
  const { getQuiz } = useQuizzes();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<{ [key: string]: number[] }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ passed: boolean; score: number } | null>(null);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  const loadQuiz = async () => {
    try {
      setLoading(true);
      const quizData = await getQuiz(quizId);
      setQuiz(quizData);
    } catch (error) {
      toast.error('Failed to load quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;

    try {
      setSubmitting(true);
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedAnswers]) => ({
        questionId,
        selectedAnswers,
      }));

      const quizResult = await onSubmit(formattedAnswers);
      setResult(quizResult);
    } catch (error) {
      toast.error('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !quiz) {
    return <div>Loading quiz...</div>;
  }

  if (completed) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Quiz Completed</h3>
        <p className="text-muted-foreground">You've already completed this quiz successfully.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {result ? (
        <div className="text-center py-8">
          <h3 className="text-xl font-semibold mb-4">
            Quiz Result: {result.score}%
          </h3>
          {result.passed ? (
            <>
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-green-600">Congratulations! You passed the quiz.</p>
            </>
          ) : (
            <>
              <p className="text-red-600">You didn't pass. Please try again.</p>
              <Button
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                }}
                className="mt-4"
              >
                Retry Quiz
              </Button>
            </>
          )}
        </div>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-semibold mb-4">{quiz.title}</h2>
            <p className="text-muted-foreground">{quiz.description}</p>
          </div>

          <div className="space-y-6">
            {quiz.questions.map((question, index) => (
              <Card key={question.id}>
                <CardHeader>
                  <CardTitle className="text-base">
                    {index + 1}. {question.question}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center space-x-2">
                        <input
                          type={question.type === 'single' ? 'radio' : 'checkbox'}
                          id={`${question.id}-${optionIndex}`}
                          name={question.id}
                          checked={answers[question.id]?.includes(optionIndex)}
                          onChange={(e) => {
                            if (question.type === 'single') {
                              setAnswers({
                                ...answers,
                                [question.id]: [optionIndex],
                              });
                            } else {
                              const currentAnswers = answers[question.id] || [];
                              if (e.target.checked) {
                                setAnswers({
                                  ...answers,
                                  [question.id]: [...currentAnswers, optionIndex],
                                });
                              } else {
                                setAnswers({
                                  ...answers,
                                  [question.id]: currentAnswers.filter(a => a !== optionIndex),
                                });
                              }
                            }
                          }}
                          className="h-4 w-4"
                        />
                        <label
                          htmlFor={`${question.id}-${optionIndex}`}
                          className="text-sm"
                        >
                          {option}
                        </label>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button
            onClick={handleSubmit}
            disabled={submitting || Object.keys(answers).length !== quiz.questions.length}
            className="w-full"
          >
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </Button>
        </>
      )}
    </div>
  );
}