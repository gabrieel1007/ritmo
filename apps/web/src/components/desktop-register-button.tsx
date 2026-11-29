import { RegisterGoalButton } from "./register-goal-button";

type DesktopRegisterButtonProps = {
  disabled: boolean;
};

export function DesktopRegisterButton({ disabled }: DesktopRegisterButtonProps) {
  return (
    <div className="hidden lg:block">
      <RegisterGoalButton disabled={disabled} />
    </div>
  );
}
