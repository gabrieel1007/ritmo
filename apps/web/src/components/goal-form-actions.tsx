import type { ReactNode } from "react";
import { Button } from "../ui/button";

type GoalFormActionsProps = {
  alert?: ReactNode;
  isPending: boolean;
  submitDisabled: boolean;
  submitLabel: string;
  onCancel?: () => void;
};

export function GoalFormActions({
  alert,
  isPending,
  submitDisabled,
  submitLabel,
  onCancel,
}: GoalFormActionsProps) {
  return (
    <div className="flex flex-col gap-4 p-5 md:p-8">
      {alert}
      <div className="flex gap-3">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            fullWidth
            disabled={isPending}
            onClick={onCancel}
          >
            Cancelar
          </Button>
        ) : null}
        <Button
          type="submit"
          fullWidth
          disabled={submitDisabled}
          isLoading={isPending}
          loadingText="Salvando…"
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
