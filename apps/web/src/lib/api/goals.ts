import type {
  CompleteGoalResponse,
  CreateGoalDto,
  GoalResultResponse,
  GoalsListResponse,
  UpdateGoalDto,
} from "@ritmo/schemas";
import { queryOptions } from "@tanstack/react-query";
import { apiRequest } from "./client";
import { queryKeys } from "./query-keys";

export const OPTIMISTIC_PREFIX = "optimistic-";

export const getGoals = () => apiRequest<GoalsListResponse>("/goals");

export const goalsQueryOptions = queryOptions({
  queryKey: queryKeys.goals,
  queryFn: getGoals,
});

export const createGoal = (input: CreateGoalDto) =>
  apiRequest<GoalResultResponse>("/goals", { method: "POST", body: input });

export const updateGoal = (goalId: string, input: UpdateGoalDto) =>
  apiRequest<GoalResultResponse>(`/goals/${goalId}`, { method: "PATCH", body: input });

export const deleteGoal = (goalId: string) =>
  apiRequest<void>(`/goals/${goalId}`, { method: "DELETE" });

export const completeGoal = (goalId: string) =>
  apiRequest<CompleteGoalResponse>(`/goals/${goalId}/completions`, { method: "POST" });

export const undoCompletion = (goalId: string, completionId: string) =>
  apiRequest<GoalResultResponse>(`/goals/${goalId}/completions/${completionId}`, {
    method: "DELETE",
  });
