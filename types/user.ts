export type UserRole = 'student' | 'tutor' | 'admin';


export interface User {
  status: string;
  id: string;
  name: string;
  email: string;
  role: UserRole;
  skills?: string[];
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}