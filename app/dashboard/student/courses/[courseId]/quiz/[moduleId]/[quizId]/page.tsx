"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuizzes } from '@/hooks/use-quizzes';
import { Quiz, QuizQuestion } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
// import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { CheckCircle, Timer, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { useCourses } from '@/hooks/use-courses';
import { useModules } from '@/hooks/use-modules';

export default function QuizTaking({ params }: { params: { courseId: string; moduleId: string; quizId: string } }) {
  const router = useRouter();
  const { user } = useAuth();
  const { getQuiz, submitQuizAttempt } = useQuizzes();
  const { getCourseProgress, updateCourseProgress } = useCourses();
  const { getModules } = useModules();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: string]: number[] }>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    percentage: number;
  } | null>(null);

  useEffect(() => {
    loadQuiz();
  }, [params.quizId]);

  useEffect(() => {
    if (quiz?.timeLimit && !quizSubmitted) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev === null) return quiz?.timeLimit! * 60;
          if (prev <= 0) {
            clearInterval(timer);
            handleSubmitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [quiz, quizSubmitted]);

  const loadQuiz = async () => {
    try {
      const quizData = await getQuiz(
        params.courseId,
        params.moduleId,
        params.quizId
      );
      setQuiz(quizData);
      if (quizData.timeLimit) {
        setTimeLeft(quizData.timeLimit * 60);
      }
    } catch (error) {
      toast.error('Failed to load quiz');
      router.push(`/dashboard/student/courses/${params.courseId}`);
    }
  };

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    if (quizSubmitted) return;

    const currentQuestion = quiz?.questions[currentQuestionIndex];
    if (!currentQuestion) return;

    if (currentQuestion.type === 'single') {
      setSelectedAnswers({
        ...selectedAnswers,
        [questionId]: [answerIndex],
      });
    } else {
      const currentAnswers = selectedAnswers[questionId] || [];
      const newAnswers = currentAnswers.includes(answerIndex)
        ? currentAnswers.filter(a => a !== answerIndex)
        : [...currentAnswers, answerIndex];
      setSelectedAnswers({
        ...selectedAnswers,
        [questionId]: newAnswers,
      });
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quiz || !user) return;

    try {
      const formattedAnswers = Object.entries(selectedAnswers).map(([questionId, answers]) => ({
        questionId,
        selectedAnswers: answers,
      }));

      const result = await submitQuizAttempt(user.id, params.courseId, params.moduleId, params.quizId, formattedAnswers);
      setQuizResult(result);
      setQuizSubmitted(true);

      if (result.passed) {
        try {
          const progress = await getCourseProgress(user.id, params.courseId);

          if (!progress) return;

          if (!progress.completedContents.includes(params.quizId)) {
            const updatedCompletedContents = [...progress.completedContents, params.quizId];

            const moduleData = await getModules(params.courseId);
            const currentModule = moduleData.find(m => m.id === params.moduleId);
            const isModuleComplete = currentModule?.contents?.every(
              content => updatedCompletedContents.includes(content.id)
            );

            let updatedCompletedModules = [...progress.completedModules];
            if (isModuleComplete && !updatedCompletedModules.includes(params.moduleId)) {
              updatedCompletedModules.push(params.moduleId);
            }

            const totalContents = moduleData.reduce(
              (sum, module) => sum + (module.contents?.length || 0),
              0
            );
            const overallProgress = (updatedCompletedContents.length / totalContents) * 100;

            await updateCourseProgress(user.id, params.courseId, {
              completedContents: updatedCompletedContents,
              completedModules: updatedCompletedModules,
              overallProgress,
            });
          }
        } catch (error) {
          console.error('Failed to update course progress:', error);
        }
      }
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  if (!quiz) {
    return <div>Loading...</div>;
  }

  if (quizSubmitted && quizResult) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {quizResult.passed ? (
                <CheckCircle className="h-6 w-6 text-green-500" />
              ) : (
                <AlertCircle className="h-6 w-6 text-red-500" />
              )}
              Quiz Results
            </CardTitle>
            <CardDescription>
              {quizResult.passed
                ? 'Congratulations! You passed the quiz.'
                : 'Keep practicing! You can try the quiz again.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Score</span>
                <span>{quizResult.percentage.toFixed(1)}%</span>
              </div>
              {/* <Progress value={quizResult.percentage} className="h-2" /> */}
            </div>
            <Button
              className="w-full"
              onClick={() => router.push(`/dashboard/student/courses/${params.courseId}`)}
            >
              Return to Course
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>{quiz.title}</CardTitle>
            {timeLeft !== null && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Timer className="h-4 w-4" />
                <span>
                  {Math.floor(timeLeft / 60)}:
                  {(timeLeft % 60).toString().padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
          <CardDescription>
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </CardDescription>
          {/* <Progress value={progress} className="h-2" /> */}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium">{currentQuestion.question}</h3>
            <div className="space-y-2">
              {currentQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-2"
                >
                  <input
                    type={currentQuestion.type === 'single' ? 'radio' : 'checkbox'}
                    checked={(selectedAnswers[currentQuestion.id] || []).includes(index)}
                    onChange={() => handleAnswerSelect(currentQuestion.id, index)}
                    className="h-4 w-4"
                  />
                  <label className="text-sm">{option}</label>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentQuestionIndex(i => i - 1)}
              disabled={currentQuestionIndex === 0}
            >
              Previous
            </Button>
            {currentQuestionIndex === quiz.questions.length - 1 ? (
              <Button onClick={handleSubmitQuiz}>Submit Quiz</Button>
            ) : (
              <Button onClick={() => setCurrentQuestionIndex(i => i + 1)}>
                Next
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}