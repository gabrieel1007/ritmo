import type { GoalProgressResponse } from "@ritmo/schemas";
import { ConfirmDialog } from "../../../ui/confirm-dialog";
import { useDeleteGoal } from "../hooks/use-delete-goal";
import { DeleteGoalDescription } from "./delete-goal-description";

type DeleteGoalDialogProps = {
  goal: GoalProgressResponse | null;
  onOpenChange: (open: boolean) => void;
};

export function DeleteGoalDialog({ goal, onOpenChange }: DeleteGoalDialogProps) {
  const { confirm, isPending } = useDeleteGoal(goal, () => onOpenChange(false));

  return (
    <ConfirmDialog
      open={goal != null}
      onOpenChange={onOpenChange}
      title={goal ? `Excluir "${goal.title}"?` : ""}
      description={<DeleteGoalDescription completedCount={goal?.completedCount ?? 0} />}
      confirmLabel="Excluir meta"
      loadingLabel="Excluindo…"
      isPending={isPending}
      onConfirm={confirm}
    />
  );
}
