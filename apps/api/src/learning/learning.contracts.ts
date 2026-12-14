import type { LessonIdentity } from './content-identity.js';
export interface Option {
  id: string;
  text: string;
}

export interface Activity {
  id: string;
  kind: 'reading' | 'choice' | 'identify' | 'fill' | 'correct' | 'order';
  title: string;
  prompt?: string;
  paragraphs?: string[];
  markupVersion?: 1;
  pages?: string[];
  references?: number[];
  options?: Option[];
  groups?: Option[];
}

export interface Lesson {
  identity?: LessonIdentity;
  space?: 'study' | 'practice';
  id: string;
  unitId: string;
  courseId: string;
  courseTitle: string;
  unitTitle: string;
  unitNumber: number;
  number: string;
  title: string;
  contentVersion: string;
  notes: string;
  activities: Activity[];
  centralText: {
    title: string;
    sentences: { number: number; text: string }[];
    notes: string[];
  };
}

export interface AnswerState {
  value: string | string[];
  correct: boolean;
  attempts: number;
  acceptedAnswers?: string[];
  explanation?: string;
}

export interface LessonProgress {
  revision: number;
  contentVersion: string;
  currentActivityId: string;
  completedActivityIds: string[];
  answers: Record<string, AnswerState>;
  completed: boolean;
  queueOrder: string[];
  readingPositions: Record<string, number>;
  readingReveals?: Record<string, Record<string, number>>;
  navigationHistory: string[];
  awaitingContinue: boolean;
}

export interface HeartStatus {
  remaining: number;
  capacity: number;
  nextRecoveryAt: number | null;
  serverNow: number;
}

export type LessonProgressResponse = LessonProgress & { hearts?: HeartStatus };

export interface ProgressInput {
  revision: number;
  requestId: string;
  action: 'visit' | 'read' | 'answer' | 'continue' | 'reading-part' | 'reading-reveal' | 'back';
  activityId: string;
  value?: string | string[];
  readingPart?: number;
}

export function answerExplanation(feedback: unknown): string | undefined {
  if (feedback && typeof feedback === 'object' && 'explanation' in feedback &&
      typeof feedback.explanation === 'string') return feedback.explanation;
}

export function jsonValue<T>(value: unknown): T {
  return (typeof value === 'string' ? JSON.parse(value) : value) as T;
}
