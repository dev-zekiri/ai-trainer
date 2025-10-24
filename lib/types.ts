export interface User {
  id: string;
  email: string;
  displayName: string;
  fullName: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  title: string;
  content: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  isDailyQuestion?: boolean;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface Answer {
  id: string;
  questionId: string;
  question: Question;
  content: string;
  userId: string;
  userEmail: string;
  userDisplayName: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Feedback {
  id: string;
  answerId: string;
  content: string;
  userId: string;
  userEmail: string;
  userDisplayName: string;
  createdAt: Date;
  updatedAt: Date;
}
