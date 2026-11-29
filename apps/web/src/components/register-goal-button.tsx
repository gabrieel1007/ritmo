import { Plus } from "lucide-react";
import { Button } from "../ui/button";
import { useCreateGoal } from "./create-goal-context";

type RegisterGoalButtonProps = {
  disabled: boolean;
  fullWidth?: boolean;
};

export function RegisterGoalButton({ disabled, fullWidth = false }: RegisterGoalButtonProps) {
  const { open } = useCreateGoal();

  return (
    <Button
      fullWidth={fullWidth}
      icon={<Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />}
      disabled={disabled}
      onClick={open}
    >
      Cadastrar meta
    </Button>
  );
}
