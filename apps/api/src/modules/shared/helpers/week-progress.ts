import type {
  GoalProgressResponse,
  WeekSummaryResponse,
} from "../interfaces/responses.interface";

export const summarizeWeek = (
  goals: GoalProgressResponse[],
): WeekSummaryResponse => {
  const total = goals.reduce((sum, goal) => sum + goal.weeklyFrequency, 0);
  const completed = goals.reduce(
    (sum, goal) => sum + Math.min(goal.completedCount, goal.weeklyFrequency),
    0,
  );

  return {
    completed,
    total,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    isClosed: total > 0 && completed >= total,
  };
};
