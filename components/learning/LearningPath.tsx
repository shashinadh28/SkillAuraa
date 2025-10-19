"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Route,
  CheckCircle,
  Circle,
  Lock,
  PlayCircle,
  Clock,
  BookOpen,
  Award,
  TrendingUp,
  Star,
  ChevronRight,
  Target
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import Link from 'next/link';

export interface PathStep {
  id: string;
  title: string;
  description: string;
  courseId: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: 'completed' | 'in-progress' | 'locked' | 'available';
  order: number;
}

export interface LearningPathData {
  id: string;
  title: string;
  description: string;
  totalDuration: string;
  difficulty: string;
  enrolledStudents: number;
  rating: number;
  steps: PathStep[];
  progress: number;
}

interface LearningPathProps {
  path: LearningPathData;
  onEnroll?: () => void;
}

export function LearningPath({ path, onEnroll }: LearningPathProps) {
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const getStatusIcon = (status: PathStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-500 fill-current" />;
      case 'in-progress':
        return <PlayCircle className="w-6 h-6 text-primary fill-current" />;
      case 'locked':
        return <Lock className="w-6 h-6 text-muted-foreground" />;
      default:
        return <Circle className="w-6 h-6 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: PathStep['status']) => {
    switch (status) {
      case 'completed':
        return 'border-green-500 bg-green-50';
      case 'in-progress':
        return 'border-primary bg-primary/5';
      case 'locked':
        return 'border-border/50 bg-muted/30';
      default:
        return 'border-border/50 bg-white hover:border-primary/50';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'advanced':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const completedSteps = path.steps.filter(s => s.status === 'completed').length;
  const totalSteps = path.steps.length;

  return (
    <div className="space-y-6">
      {/* Path Header */}
      <Card className="border-border/50 shadow-lg bg-gradient-to-br from-white to-primary/5 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
        
        <CardContent className="p-8 relative">
          <div className="flex items-start gap-6">
            {/* Icon */}
            <motion.div
              className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center shadow-2xl flex-shrink-0"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ duration: 0.3 }}
            >
              <Route className="w-10 h-10 text-white" />
            </motion.div>

            {/* Content */}
            <div className="flex-1 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold text-foreground">{path.title}</h1>
                  <Badge className={getDifficultyColor(path.difficulty)}>
                    {path.difficulty}
                  </Badge>
                </div>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {path.description}
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{path.totalDuration}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <BookOpen className="w-4 h-4" />
                  <span className="font-medium">{totalSteps} courses</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="font-medium">{path.rating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-medium">{path.enrolledStudents.toLocaleString()} enrolled</span>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">
                    Your Progress
                  </span>
                  <span className="font-bold text-primary">
                    {completedSteps}/{totalSteps} completed ({Math.round(path.progress)}%)
                  </span>
                </div>
                <Progress value={path.progress} className="h-3" />
              </div>

              {/* Action Button */}
              {path.progress === 0 && (
                <Button
                  size="lg"
                  onClick={onEnroll}
                  className="bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  <Target className="w-5 h-5 mr-2" />
                  Start Learning Path
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Path Steps */}
      <Card className="border-border/50 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5 text-primary" />
            Learning Journey
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-[19px] top-8 bottom-8 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-border" />

            {/* Steps */}
            <div className="space-y-6">
              {path.steps.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="relative"
                >
                  <div className={`ml-12 p-6 rounded-xl border-2 transition-all duration-300 ${
                    getStatusColor(step.status)
                  } ${step.status === 'locked' ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-lg'}`}
                    onClick={() => step.status !== 'locked' && setExpandedStep(expandedStep === step.id ? null : step.id)}
                  >
                    {/* Status Icon */}
                    <div className="absolute -left-[29px] top-6 bg-white rounded-full p-1 border-4 border-background">
                      {getStatusIcon(step.status)}
                    </div>

                    {/* Step Number */}
                    <div className="absolute left-6 top-6">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-bold text-primary">{step.order}</span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="ml-16 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-bold text-lg text-foreground">
                              {step.title}
                            </h3>
                            {step.status === 'completed' && (
                              <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                                Completed
                              </Badge>
                            )}
                            {step.status === 'in-progress' && (
                              <Badge className="bg-primary/10 text-primary border-primary/20 text-xs">
                                In Progress
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                        {step.status !== 'locked' && (
                          <Link href={`/courses/${step.courseId}`}>
                            <Button
                              size="sm"
                              variant={step.status === 'in-progress' ? 'default' : 'outline'}
                              className="flex-shrink-0"
                            >
                              {step.status === 'completed' ? 'Review' : 
                               step.status === 'in-progress' ? 'Continue' : 'Start'}
                              <ChevronRight className="w-4 h-4 ml-2" />
                            </Button>
                          </Link>
                        )}
                      </div>

                      {/* Metadata */}
                      <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{step.duration}</span>
                        </div>
                        <Badge className={getDifficultyColor(step.difficulty)}>
                          {step.difficulty}
                        </Badge>
                      </div>

                      {/* Expanded Content */}
                      {expandedStep === step.id && step.status !== 'locked' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="pt-4 border-t border-border/30"
                        >
                          <div className="space-y-2 text-sm text-muted-foreground">
                            <p>• Master the core concepts and fundamentals</p>
                            <p>• Complete hands-on projects and exercises</p>
                            <p>• Earn a certificate upon completion</p>
                          </div>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Completion Reward */}
      {path.progress === 100 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="border-2 border-green-500 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
            <CardContent className="p-8 text-center">
              <motion.div
                className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-2xl"
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Award className="w-10 h-10 text-white" />
              </motion.div>
              <h3 className="text-2xl font-bold text-foreground mb-2">
                Congratulations! 🎉
              </h3>
              <p className="text-lg text-muted-foreground mb-6">
                You've completed this learning path!
              </p>
              <Button
                size="lg"
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
              >
                <Award className="w-5 h-5 mr-2" />
                View Certificate
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}


