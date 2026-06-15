export type UserRole = 'student' | 'coach';

export interface User {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface Chapter {
  id: number;
  name: string;
  description: string;
  questionCount: number;
  sort: number;
  progress?: number;
}

export type QuestionType = 'single' | 'judge';

export interface Question {
  id: number;
  chapterId: number;
  chapterName?: string;
  type: QuestionType;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  humanExplanation: string;
  regulation: string;
  version: string;
  createdAt: string;
  updatedAt: string;
}

export interface WrongRecord {
  id: number;
  studentId: number;
  questionId: number;
  question: Question;
  userAnswer: number;
  wrongCount: number;
  lastWrongAt: string;
  mastered: boolean;
  questionVersion: string;
  createdAt: string;
}

export interface StudyRecord {
  id: number;
  studentId: number;
  date: string;
  questionCount: number;
  correctCount: number;
  wrongCount: number;
  duration: number;
}

export interface ExamRecord {
  id: number;
  studentId: number;
  score: number;
  totalQuestions: number;
  correctCount: number;
  duration: number;
  passed: boolean;
  wrongQuestionIds: number[];
  createdAt: string;
}

export interface StudentStats {
  id: number;
  name: string;
  totalQuestions: number;
  correctRate: number;
  studyDays: number;
  totalWrong: number;
  registerDate: string;
  lastStudyDate?: string;
}

export interface WeakChapter {
  chapterId: number;
  chapterName: string;
  wrongCount: number;
  totalCount: number;
  wrongRate: number;
}

export interface ExamSuggestion {
  suggest: boolean;
  score: number;
  reason: string;
  suggestion: string;
  weakChapters: WeakChapter[];
}

export interface LoginRequest {
  username: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface PracticeSession {
  mode: 'chapter' | 'wrong' | 'exam';
  chapterId?: number;
  questions: Question[];
  currentIndex: number;
  answers: Record<number, number>;
  startTime: number;
}
