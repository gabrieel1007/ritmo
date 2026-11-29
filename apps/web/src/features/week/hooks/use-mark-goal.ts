import type { GoalProgressResponse, HistoryItemResponse, WeekResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "../../../api/client";
import { completeGoal, OPTIMISTIC_PREFIX } from "../../../api/goals";
import { queryKeys } from "../../../api/query-keys";
import { isSessionError } from "../../../lib/errors";
import { useOnline } from "../../../lib/use-online";
import { useToast } from "../../../ui/toast";
import { withMarkedGoal } from "../lib/optimistic-week";
import type { UndoCompletionInput } from "./use-undo-completion";

export const useMarkGoal = (undo: (input: UndoCompletionInput) => void) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();
  const [pendingGoalIds, setPendingGoalIds] = useState<string[]>([]);

  const markMutation = useMutation({
    mutationFn: (goal: GoalProgressResponse) => completeGoal(goal.id),
    onMutate: async (goal) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.week });
      const previous = queryClient.getQueryData<WeekResponse>(queryKeys.week);
      const optimisticId = `${OPTIMISTIC_PREFIX}${goal.id}`;
      setPendingGoalIds((ids) => [...ids, goal.id]);
      if (previous) {
        queryClient.setQueryData(queryKeys.week, withMarkedGoal(previous, goal, optimisticId));
      }
      return { previous, optimisticId };
    },
    onSuccess: (result, _goal, context) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) => {
        if (!current) return current;
        const item: HistoryItemResponse = {
          ...result.completion,
          goalTitle: result.goal.title,
        };
        return {
          ...current,
          goals: current.goals.map((goal) => (goal.id === result.goal.id ? result.goal : goal)),
          summary: result.summary,
          history: [item, ...current.history.filter((entry) => entry.id !== context.optimisticId)],
        };
      });

      const goalId = result.goal.id;
      const completionId = result.completion.id;
      const message = result.goal.isCompleted
        ? `"${result.goal.title}" fechada nesta semana`
        : `"${result.goal.title}" concluída · ${result.goal.completedCount} de ${result.goal.weeklyFrequency}`;

      toast.show({
        variant: "success",
        message,
        action: { label: "Desfazer", onClick: () => undo({ goalId, completionId }) },
      });
    },
    onError: (error, goal, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.week, context.previous);
      if (isSessionError(error)) return;

      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.code === "GOAL_ALREADY_COMPLETED") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        toast.show({
          variant: "error",
          message: `Você já completou "${goal.title}" ${goal.weeklyFrequency}x nesta semana.`,
          action: { label: "Entendi", onClick: () => undefined, needsConnection: false },
        });
        return;
      }
      if (apiError?.code === "ALREADY_DONE_TODAY" || apiError?.code === "GOAL_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        return;
      }
      toast.show({
        variant: "error",
        message: `Não deu pra marcar "${goal.title}". Tente de novo.`,
        action: { label: "Tentar de novo", onClick: () => markMutation.mutate(goal) },
      });
    },
    onSettled: (_data, _error, goal) => {
      setPendingGoalIds((ids) => ids.filter((id) => id !== goal.id));
    },
  });

  const markGoal = (goal: GoalProgressResponse) => {
    if (!isOnline || pendingGoalIds.includes(goal.id)) return;
    markMutation.mutate(goal);
  };

  return { markGoal, pendingGoalIds };
};
