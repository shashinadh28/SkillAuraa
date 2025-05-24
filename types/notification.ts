export interface Notification {
  id: string;
  userId: string;
  type: 'course_pending' | 'course_approved' | 'course_rejected';
  title: string;
  message: string;
  courseId?: string;
  courseName?: string;
  read: boolean;
  createdAt: Date;
} 