import { RegisterGoalButton } from "./register-goal-button";

type MobileRegisterButtonProps = {
  disabled: boolean;
};

export function MobileRegisterButton({ disabled }: MobileRegisterButtonProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-divider bg-bg p-5 md:hidden">
      <RegisterGoalButton disabled={disabled} fullWidth />
    </div>
  );
}
