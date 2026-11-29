import type { GoalProgressResponse } from "@ritmo/schemas";
import { GoalForm } from "../../../components/goal-form";
import { GoalSaveErrorAlert } from "../../../components/goal-save-error-alert";
import { goalTitleTakenMessage } from "../../../lib/goal-messages";
import { Drawer } from "../../../ui/drawer";
import { useUpdateGoal } from "../hooks/use-update-goal";
import { GoalClosedInfo } from "./goal-closed-info";

type EditGoalDrawerProps = {
  goal: GoalProgressResponse | null;
  onOpenChange: (open: boolean) => void;
};

export function EditGoalDrawer({ goal, onOpenChange }: EditGoalDrawerProps) {
  const update = useUpdateGoal(goal, () => onOpenChange(false));

  const alert = update.saveError ? (
    <GoalSaveErrorAlert />
  ) : update.showClosedInfo && goal && update.current ? (
    <GoalClosedInfo
      completedCount={goal.completedCount}
      weeklyFrequency={update.current.weeklyFrequency}
    />
  ) : undefined;

  return (
    <Drawer
      open={goal != null}
      onOpenChange={onOpenChange}
      title="Editar meta"
      description="Mude o nome ou quantas vezes por semana. O que você já marcou continua contando."
      initialFocus={false}
    >
      {goal ? (
        <GoalForm
          defaultValues={{ title: goal.title, weeklyFrequency: goal.weeklyFrequency }}
          onValuesChange={update.setValues}
          onSubmit={update.submit}
          isPending={update.isPending}
          submitDisabled={!update.hasChanges}
          titleError={update.takenTitle ? goalTitleTakenMessage(update.takenTitle) : undefined}
          submitLabel={update.saveError ? "Tentar de novo" : "Salvar alterações"}
          alert={alert}
          onCancel={() => onOpenChange(false)}
        />
      ) : null}
    </Drawer>
  );
}
