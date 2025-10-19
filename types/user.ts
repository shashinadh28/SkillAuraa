export type UserRole = 'student' | 'tutor' | 'admin';


export interface User {
  status: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skills?: string[];
  avatar?: string;
  profilePhoto?: string;
  phone?: string;
  dateOfBirth?: Date;
  country?: string;
  city?: string;
  bio?: string;
  website?: string;
  linkedIn?: string;
  twitter?: string;
  github?: string;
  education?: string;
  experience?: string;
  interests?: string[];
  preferredLanguage?: string;
  timezone?: string;
  profileCompleted?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}