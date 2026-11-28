import type { CompleteGoalResponse, CreateGoalDto, GoalResultResponse } from "@ritmo/schemas";
import { apiRequest } from "./client";

export const OPTIMISTIC_PREFIX = "optimistic-";

export const createGoal = (input: CreateGoalDto) =>
  apiRequest<GoalResultResponse>("/goals", { method: "POST", body: input });

export const deleteGoal = (goalId: string) =>
  apiRequest<void>(`/goals/${goalId}`, { method: "DELETE" });

export const completeGoal = (goalId: string) =>
  apiRequest<CompleteGoalResponse>(`/goals/${goalId}/completions`, { method: "POST" });

export const undoCompletion = (goalId: string, completionId: string) =>
  apiRequest<GoalResultResponse>(`/goals/${goalId}/completions/${completionId}`, {
    method: "DELETE",
  });
