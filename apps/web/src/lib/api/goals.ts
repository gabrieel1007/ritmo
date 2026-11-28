import type { CompleteGoalResponse, GoalResultResponse } from "@ritmo/schemas";
import { apiRequest } from "./client";

export const OPTIMISTIC_PREFIX = "optimistic-";

export const completeGoal = (goalId: string) =>
  apiRequest<CompleteGoalResponse>(`/goals/${goalId}/completions`, { method: "POST" });

export const undoCompletion = (goalId: string, completionId: string) =>
  apiRequest<GoalResultResponse>(`/goals/${goalId}/completions/${completionId}`, {
    method: "DELETE",
  });
