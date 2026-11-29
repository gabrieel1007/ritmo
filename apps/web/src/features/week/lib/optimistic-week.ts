import type { GoalProgressResponse, HistoryItemResponse, WeekResponse } from "@ritmo/schemas";
import { summarizeGoals } from "../../../lib/week-cache";

export const withMarkedGoal = (
  week: WeekResponse,
  goal: GoalProgressResponse,
  optimisticId: string,
): WeekResponse => {
  const goals = week.goals.map((current) =>
    current.id === goal.id
      ? {
          ...current,
          completedCount: current.completedCount + 1,
          doneToday: true,
          isCompleted: current.completedCount + 1 >= current.weeklyFrequency,
        }
      : current,
  );
  const completion: HistoryItemResponse = {
    id: optimisticId,
    goalId: goal.id,
    goalTitle: goal.title,
    completedOn: week.today,
    completedAt: new Date(),
  };
  return { ...week, goals, summary: summarizeGoals(goals), history: [completion, ...week.history] };
};

export const withRemovedCompletion = (
  week: WeekResponse,
  goalId: string,
  completionId: string,
): WeekResponse => {
  const removed = week.history.find((item) => item.id === completionId);
  const goals = week.goals.map((goal) => {
    if (goal.id !== goalId) return goal;
    const completedCount = Math.max(0, goal.completedCount - 1);
    return {
      ...goal,
      completedCount,
      doneToday: removed?.completedOn === week.today ? false : goal.doneToday,
      isCompleted: completedCount >= goal.weeklyFrequency,
    };
  });
  return {
    ...week,
    goals,
    summary: summarizeGoals(goals),
    history: week.history.filter((item) => item.id !== completionId),
  };
};
