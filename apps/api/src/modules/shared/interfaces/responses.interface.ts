import type { ErrorCode } from "../errors/app-error";

export interface ErrorResponse {
  code: ErrorCode;
  message: string;
  [detail: string]: unknown;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  initials: string;
  timezone: string;
}

export interface GoalProgressResponse {
  id: string;
  title: string;
  weeklyFrequency: number;
  completedCount: number;
  doneToday: boolean;
  isCompleted: boolean;
}

export interface WeekSummaryResponse {
  completed: number;
  total: number;
  percentage: number;
  isClosed: boolean;
}

export interface CompletionResponse {
  id: string;
  goalId: string;
  completedOn: string;
  completedAt: Date;
}

export interface HistoryItemResponse extends CompletionResponse {
  goalTitle: string;
}

export interface GoalResultResponse {
  goal: GoalProgressResponse;
  summary: WeekSummaryResponse;
}
