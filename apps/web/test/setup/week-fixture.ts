import type { GoalProgressResponse, HistoryItemResponse, WeekResponse } from "@ritmo/schemas";

export const buildGoal = (overrides: Partial<GoalProgressResponse> = {}): GoalProgressResponse => ({
  id: "goal-meditate",
  title: "Meditar",
  weeklyFrequency: 5,
  completedCount: 3,
  doneToday: false,
  isCompleted: false,
  ...overrides,
});

export const buildHistoryItem = (
  overrides: Partial<HistoryItemResponse> = {},
): HistoryItemResponse => ({
  id: "completion-1",
  goalId: "goal-meditate",
  goalTitle: "Meditar",
  completedOn: "2026-11-25",
  completedAt: new Date("2026-11-25T22:00:00Z"),
  ...overrides,
});

export const buildWeek = (overrides: Partial<WeekResponse> = {}): WeekResponse => ({
  today: "2026-11-26",
  weekStart: "2026-11-22",
  weekEnd: "2026-11-28",
  nextWeekStart: "2026-11-29",
  summary: { completed: 3, total: 5, percentage: 60, isClosed: false },
  goals: [buildGoal()],
  history: [buildHistoryItem()],
  ...overrides,
});
