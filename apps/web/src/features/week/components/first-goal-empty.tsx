import { Plus } from "lucide-react";
import { useCreateGoal } from "../../../components/create-goal-context";
import { Button } from "../../../ui/button";
import { FirstGoalIllustration } from "./first-goal-illustration";

type FirstGoalEmptyProps = {
  disabled: boolean;
};

export function FirstGoalEmpty({ disabled }: FirstGoalEmptyProps) {
  const { open } = useCreateGoal();

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <FirstGoalIllustration />
      <div className="flex flex-col gap-2">
        <h2 className="text-title text-text">Sua semana começa aqui</h2>
        <p className="max-w-md text-body text-text-muted">
          Cadastre uma atividade que te faz bem e quantas vezes por semana você quer fazer.
        </p>
      </div>
      <Button
        icon={<Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />}
        disabled={disabled}
        onClick={open}
      >
        Cadastrar primeira meta
      </Button>
    </div>
  );
}
