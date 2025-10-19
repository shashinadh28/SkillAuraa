"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle,
  XCircle,
  Clock,
  Trophy,
  Target,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

interface InteractiveQuizProps {
  questions: QuizQuestion[];
  courseId: string;
  onComplete?: (score: number, totalPoints: number) => void;
  timeLimit?: number; // in seconds
}

export function InteractiveQuiz({
  questions,
  courseId,
  onComplete,
  timeLimit
}: InteractiveQuizProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [correctAnswers, setCorrectAnswers] = useState<Set<number>>(new Set());
  const [showExplanation, setShowExplanation] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const totalQuestions = questions.length;
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
  const earnedPoints = Array.from(correctAnswers).reduce(
    (sum, idx) => sum + questions[idx].points,
    0
  );
  const accuracy = answeredQuestions.size > 0 
    ? (correctAnswers.size / answeredQuestions.size) * 100 
    : 0;

  useEffect(() => {
    if (!quizStarted || quizCompleted || !timeLimit) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleQuizComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, quizCompleted, timeLimit]);

  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  const handleSelectAnswer = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswer(optionIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;

    setIsAnswered(true);
    setAnsweredQuestions(new Set(answeredQuestions).add(currentQuestion));

    const isCorrect = selectedAnswer === questions[currentQuestion].correctAnswer;
    
    if (isCorrect) {
      setCorrectAnswers(new Set(correctAnswers).add(currentQuestion));
      toast.success('Correct! 🎉', {
        description: `+${questions[currentQuestion].points} points`,
        duration: 2000
      });
    } else {
      toast.error('Incorrect', {
        description: 'Check the explanation below',
        duration: 2000
      });
    }

    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowExplanation(false);
    } else {
      handleQuizComplete();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowExplanation(false);
    }
  };

  const handleQuizComplete = () => {
    setQuizCompleted(true);
    onComplete?.(earnedPoints, totalPoints);
  };

  const handleRetakeQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnsweredQuestions(new Set());
    setCorrectAnswers(new Set());
    setShowExplanation(false);
    setIsAnswered(false);
    setTimeRemaining(timeLimit || 0);
    setQuizStarted(false);
    setQuizCompleted(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Start Screen
  if (!quizStarted) {
    return (
      <Card className="border-border/50 shadow-lg bg-white max-w-2xl mx-auto">
        <CardContent className="p-12 text-center space-y-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-2xl"
          >
            <Target className="w-12 h-12 text-white" />
          </motion.div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Ready for the Quiz?</h2>
            <p className="text-lg text-muted-foreground">
              Test your knowledge and earn points!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
              <div className="text-2xl font-bold text-primary mb-1">{totalQuestions}</div>
              <div className="text-sm text-muted-foreground">Questions</div>
            </div>
            <div className="p-4 bg-secondary/5 rounded-xl border border-secondary/20">
              <div className="text-2xl font-bold text-secondary mb-1">{totalPoints}</div>
              <div className="text-sm text-muted-foreground">Total Points</div>
            </div>
          </div>

          {timeLimit && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Clock className="w-5 h-5" />
              <span>Time Limit: {formatTime(timeLimit)}</span>
            </div>
          )}

          <Button
            size="lg"
            onClick={handleStartQuiz}
            className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Start Quiz
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Results Screen
  if (quizCompleted) {
    const percentage = (earnedPoints / totalPoints) * 100;
    const passed = percentage >= 70;

    return (
      <Card className="border-border/50 shadow-lg bg-white max-w-2xl mx-auto">
        <CardContent className="p-12 text-center space-y-6">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, type: "spring" }}
            className={`w-32 h-32 mx-auto rounded-full ${
              passed 
                ? 'bg-gradient-to-br from-green-400 to-emerald-600' 
                : 'bg-gradient-to-br from-orange-400 to-red-600'
            } flex items-center justify-center shadow-2xl`}
          >
            <Trophy className="w-16 h-16 text-white" />
          </motion.div>

          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground">
              {passed ? 'Congratulations! 🎉' : 'Good Try! 💪'}
            </h2>
            <p className="text-lg text-muted-foreground">
              {passed 
                ? 'You passed the quiz!'
                : 'Keep learning and try again!'}
            </p>
          </div>

          <div className="space-y-6">
            {/* Score Circle */}
            <div className="relative w-48 h-48 mx-auto">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-muted"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  className={passed ? 'text-green-500' : 'text-orange-500'}
                  initial={{ strokeDashoffset: 553 }}
                  animate={{ 
                    strokeDashoffset: 553 - (553 * percentage) / 100
                  }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  style={{ strokeDasharray: 553 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-black text-foreground">
                  {percentage.toFixed(0)}%
                </span>
                <span className="text-sm text-muted-foreground mt-1">Score</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
              <div className="p-4 bg-green-50 rounded-xl border border-green-200">
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {correctAnswers.size}
                </div>
                <div className="text-sm text-green-700">Correct</div>
              </div>
              <div className="p-4 bg-red-50 rounded-xl border border-red-200">
                <div className="text-2xl font-bold text-red-600 mb-1">
                  {answeredQuestions.size - correctAnswers.size}
                </div>
                <div className="text-sm text-red-700">Incorrect</div>
              </div>
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                <div className="text-2xl font-bold text-primary mb-1">
                  {earnedPoints}
                </div>
                <div className="text-sm text-primary">Points</div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-center">
            <Button
              size="lg"
              variant="outline"
              onClick={handleRetakeQuiz}
              className="border-2"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Retake Quiz
            </Button>
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90"
              onClick={() => window.location.href = `/courses/${courseId}`}
            >
              Continue Learning
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Quiz Question Screen
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const isCorrect = selectedAnswer === question.correctAnswer;
  const difficultyColors = {
    easy: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    hard: 'bg-red-100 text-red-700 border-red-200'
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <Card className="border-border/50 shadow-lg bg-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="text-base px-4 py-1">
                Question {currentQuestion + 1} of {totalQuestions}
              </Badge>
              <Badge className={difficultyColors[question.difficulty]}>
                {question.difficulty}
              </Badge>
            </div>
            <div className="flex items-center gap-4">
              {timeLimit > 0 && (
                <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  timeRemaining < 60 ? 'bg-red-50 text-red-600' : 'bg-muted'
                }`}>
                  <Clock className="w-5 h-5" />
                  <span className="font-mono font-bold">{formatTime(timeRemaining)}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-muted-foreground">
                <Trophy className="w-5 h-5" />
                <span className="font-semibold">{earnedPoints}/{totalPoints}</span>
              </div>
            </div>
          </div>

          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-border/50 shadow-lg bg-white">
            <CardHeader>
              <CardTitle className="text-2xl leading-relaxed">
                {question.question}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Options */}
              <div className="space-y-3">
                {question.options.map((option, index) => {
                  const isSelected = selectedAnswer === index;
                  const isCorrectOption = index === question.correctAnswer;
                  const showCorrect = isAnswered && isCorrectOption;
                  const showIncorrect = isAnswered && isSelected && !isCorrectOption;

                  return (
                    <motion.button
                      key={index}
                      whileHover={!isAnswered ? { scale: 1.02, x: 5 } : {}}
                      whileTap={!isAnswered ? { scale: 0.98 } : {}}
                      onClick={() => handleSelectAnswer(index)}
                      disabled={isAnswered}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-300 ${
                        showCorrect
                          ? 'border-green-500 bg-green-50'
                          : showIncorrect
                          ? 'border-red-500 bg-red-50'
                          : isSelected
                          ? 'border-primary bg-primary/5'
                          : 'border-border/50 bg-white hover:border-primary/50 hover:bg-muted/30'
                      } ${isAnswered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex-1 font-medium">{option}</span>
                        {showCorrect && (
                          <CheckCircle className="w-6 h-6 text-green-600" />
                        )}
                        {showIncorrect && (
                          <XCircle className="w-6 h-6 text-red-600" />
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {showExplanation && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`p-4 rounded-xl ${
                      isCorrect ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                      )}
                      <div>
                        <h4 className="font-semibold mb-1 text-foreground">
                          {isCorrect ? 'Excellent! 🎉' : 'Not quite right'}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {question.explanation}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={handlePreviousQuestion}
                  disabled={currentQuestion === 0}
                  className="flex-1"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                {!isAnswered ? (
                  <Button
                    onClick={handleSubmitAnswer}
                    disabled={selectedAnswer === null}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white"
                  >
                    Submit Answer
                  </Button>
                ) : (
                  <Button
                    onClick={handleNextQuestion}
                    className="flex-1 bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white"
                  >
                    {currentQuestion === totalQuestions - 1 ? 'Finish Quiz' : 'Next Question'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}


