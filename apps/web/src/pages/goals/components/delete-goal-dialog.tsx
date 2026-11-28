import type { GoalProgressResponse, GoalsListResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { ConfirmDialog } from "../../../components/ui/confirm-dialog";
import { useToast } from "../../../components/ui/toast";
import { ApiError } from "../../../lib/api/client";
import { deleteGoal } from "../../../lib/api/goals";
import { queryKeys } from "../../../lib/api/query-keys";
import { useOnline } from "../../../lib/use-online";

type DeleteGoalDialogProps = {
  goal: GoalProgressResponse | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteGoalDialog({ goal, onOpenChange }: DeleteGoalDialogProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();

  const deleteMutation = useMutation({
    mutationFn: (target: GoalProgressResponse) => deleteGoal(target.id),
    onSuccess: (_data, target) => {
      queryClient.setQueryData<GoalsListResponse>(queryKeys.goals, (current) => {
        if (!current) return current;
        const goals = current.goals.filter((item) => item.id !== target.id);
        return {
          summary: {
            goalsCount: goals.length,
            totalWeeklyFrequency: goals.reduce((sum, item) => sum + item.weeklyFrequency, 0),
          },
          goals,
        };
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.week });
      onOpenChange(false);
      toast.show({ variant: "success", message: `"${target.title}" foi excluída` });
    },
    onError: (error, target) => {
      onOpenChange(false);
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

  const description =
    goal && goal.completedCount > 0 ? (
      <>
        As <strong className="font-medium">{goal.completedCount}</strong> vezes que você marcou
        nesta semana também saem do histórico. Não dá pra desfazer.
      </>
    ) : (
      "Não dá pra desfazer."
    );

  return (
    <ConfirmDialog
      open={goal != null}
      onOpenChange={onOpenChange}
      title={goal ? `Excluir "${goal.title}"?` : ""}
      description={description}
      confirmLabel="Excluir meta"
      loadingLabel="Excluindo…"
      isPending={deleteMutation.isPending}
      onConfirm={() => {
        if (!isOnline || !goal) return;
        deleteMutation.mutate(goal);
      }}
    />
  );
}
