import type { GoalProgressResponse, GoalsListResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { ApiError } from "../../../api/client";
import { deleteGoal } from "../../../api/goals";
import { queryKeys } from "../../../api/query-keys";
import { isSessionError } from "../../../lib/errors";
import { useOnline } from "../../../lib/use-online";
import { useToast } from "../../../ui/toast";
import { toGoalsList } from "../lib/to-goals-list";

export const useDeleteGoal = (goal: GoalProgressResponse | null, close: () => void) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();

  const deleteMutation = useMutation({
    mutationFn: (target: GoalProgressResponse) => deleteGoal(target.id),
    onSuccess: (_data, target) => {
      queryClient.setQueryData<GoalsListResponse>(queryKeys.goals, (current) =>
        current ? toGoalsList(current.goals.filter((item) => item.id !== target.id)) : current,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.week });
      close();
      toast.show({ variant: "success", message: `"${target.title}" foi excluída` });
    },
    onError: (error, target) => {
      close();
      if (isSessionError(error)) return;
      if (error instanceof ApiError && error.code === "GOAL_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.goals });
        return;
      }
      toast.show({
        variant: "error",
        message: `Não deu pra excluir "${target.title}". Confira a conexão.`,
        action: { label: "Tentar de novo", onClick: () => deleteMutation.mutate(target) },
      });
    },
  });

  const resetDelete = deleteMutation.reset;

  useEffect(() => {
    if (!goal) resetDelete();
  }, [goal, resetDelete]);

  return {
    confirm: () => {
      if (!isOnline || !goal) return;
      deleteMutation.mutate(goal);
    },
    isPending: deleteMutation.isPending,
  };
};
