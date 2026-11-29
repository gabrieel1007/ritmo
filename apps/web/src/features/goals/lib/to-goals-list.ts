import type { GoalProgressResponse, GoalsListResponse } from "@ritmo/schemas";

export const toGoalsList = (goals: GoalProgressResponse[]): GoalsListResponse => ({
  summary: {
    goalsCount: goals.length,
    totalWeeklyFrequency: goals.reduce((sum, item) => sum + item.weeklyFrequency, 0),
  },
  goals,
});
