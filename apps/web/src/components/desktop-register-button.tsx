import { RegisterGoalButton } from "./register-goal-button";

type DesktopRegisterButtonProps = {
  disabled: boolean;
};

export function DesktopRegisterButton({ disabled }: DesktopRegisterButtonProps) {
  return (
    <div className="hidden md:block">
      <RegisterGoalButton disabled={disabled} />
    </div>
  );
}
