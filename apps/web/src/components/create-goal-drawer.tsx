import { goalTitleTakenMessage } from "../lib/goal-messages";
import { useCreateGoalForm } from "../lib/use-create-goal-form";
import { Drawer } from "../ui/drawer";
import { GoalForm } from "./goal-form";
import { GoalSaveErrorAlert } from "./goal-save-error-alert";

type CreateGoalDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateGoalDrawer({ open, onOpenChange }: CreateGoalDrawerProps) {
  const { submit, isPending, takenTitle, saveError } = useCreateGoalForm(open, () =>
    onOpenChange(false),
  );

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title="Cadastrar meta"
      description="Uma atividade que te faz bem e quantas vezes por semana você quer fazer."
      initialFocus={false}
    >
      <GoalForm
        onSubmit={submit}
        isPending={isPending}
        titleError={takenTitle ? goalTitleTakenMessage(takenTitle) : undefined}
        submitLabel={saveError ? "Tentar de novo" : "Salvar"}
        alert={saveError ? <GoalSaveErrorAlert /> : undefined}
        onCancel={() => onOpenChange(false)}
      />
    </Drawer>
  );
}
