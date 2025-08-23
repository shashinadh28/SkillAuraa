export type CourseStatus = 'draft' | 'published' | 'archived' | 'pending' | 'rejected' | 'approved';
export type ContentType = 'video' | 'text' | 'quiz';
export type QuestionType = 'single' | 'multiple';

export interface Course {
  certificateUrl: any;
  id: string;
  tutorId: string;
  title: string;
  description: string;
  thumbnail: string;
  price: number;
  status: CourseStatus;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // in minutes
  enrolledStudents: number;
  rating: number;
  modules: Module[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Module {
  id: string;
  courseId: string;
  title: string;
  description: string;
  order: number;
  contents: ModuleContent[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ModuleContent {
  id: string;
  moduleId: string;
  title: string;
  type: ContentType;
  content: string;
  assetId?: string; // Bunny.net video GUID for video content
  embedUrl?: string; // Bunny.net embed URL for video content
  description?: string;
  duration?: number;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Quiz {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  timeLimit?: number; // in minutes
  passingScore: number;
  questions: QuizQuestion[];
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctAnswers: number[]; // indices of correct options
  points: number;
  order: number;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  quizId: string;
  answers: {
    questionId: string;
    selectedAnswers: number[];
  }[];
  score: number;
  passed: boolean;
  startedAt: Date;
  completedAt: Date;
}

export interface CourseProgress {
  id: string;
  userId: string;
  courseId: string;
  completedModules: string[]; // module IDs
  completedContents: string[]; // content IDs
  completedQuizzes: string[]; // quiz IDs
  overallProgress: number; // percentage
  startedAt: Date;
  lastAccessedAt: Date;
  certificateIssued: boolean;
  certificateUrl?: string;
}

export interface CourseAnalytics {
  totalEnrollments: number;
  totalRevenue: number;
  averageRating: number;
  completionRate: number;
  studentEngagement: {
    date: string;
    activeStudents: number;
  }[];
  revenueHistory: {
    date: string;
    amount: number;
  }[];
}