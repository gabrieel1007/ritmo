export interface CalendarWeek {
  today: string;
  weekStart: string;
  weekEnd: string;
  nextWeekStart: string;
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

export interface CompleteGoalResponse extends GoalResultResponse {
  completion: CompletionResponse;
}

export interface UserPayload {
  user: UserResponse;
}

export interface GoalsListResponse {
  summary: { goalsCount: number; totalWeeklyFrequency: number };
  goals: GoalProgressResponse[];
}

export interface WeekResponse extends CalendarWeek {
  summary: WeekSummaryResponse;
  goals: GoalProgressResponse[];
  history: HistoryItemResponse[];
}

export interface ForgotPasswordResponse {
  resendAvailableAt: string;
}

export interface ValidateResetTokenResponse {
  email: string;
}
