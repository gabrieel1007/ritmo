import type { HistoryItemResponse, WeekResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../../../api/client";
import { undoCompletion } from "../../../api/goals";
import { queryKeys } from "../../../api/query-keys";
import { isSessionError } from "../../../lib/errors";
import { useOnline } from "../../../lib/use-online";
import { useToast } from "../../../ui/toast";
import { withRemovedCompletion } from "../lib/optimistic-week";

export type UndoCompletionInput = {
  goalId: string;
  completionId: string;
};

export const useUndoCompletion = () => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();

  const undoMutation = useMutation({
    mutationFn: ({ goalId, completionId }: UndoCompletionInput) =>
      undoCompletion(goalId, completionId),
    onMutate: async ({ goalId, completionId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.week });
      const previous = queryClient.getQueryData<WeekResponse>(queryKeys.week);
      if (previous) {
        queryClient.setQueryData(
          queryKeys.week,
          withRemovedCompletion(previous, goalId, completionId),
        );
      }
      return { previous };
    },
    onSuccess: (result) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) => {
        if (!current) return current;
        return {
          ...current,
          goals: current.goals.map((goal) => (goal.id === result.goal.id ? result.goal : goal)),
          summary: result.summary,
        };
      });
    },
    onError: (error, variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.week, context.previous);
      if (isSessionError(error)) return;
      if (error instanceof ApiError && error.code === "COMPLETION_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        return;
      }
      toast.show({
        variant: "error",
        message: "Não deu pra desfazer. Tente de novo.",
        action: { label: "Tentar de novo", onClick: () => undoMutation.mutate(variables) },
      });
    },
  });

  const undoItem = (item: HistoryItemResponse) => {
    if (!isOnline) return;
    undoMutation.mutate({ goalId: item.goalId, completionId: item.id });
  };

  return { undo: undoMutation.mutate, undoItem };
};
