import { AlertDialog } from "@base-ui/react/alert-dialog";
import type { ReactNode } from "react";
import { useOnline } from "../../lib/use-online";
import { Button } from "./button";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  isPending?: boolean;
  onConfirm: () => void;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  loadingLabel,
  isPending = false,
  onConfirm,
}: ConfirmDialogProps) {
  const isOnline = useOnline();

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && isPending) return;
        onOpenChange(next);
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-overlay transition-opacity duration-medium ease-standard data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <AlertDialog.Popup
          className={[
            "fixed z-50 flex flex-col gap-6 bg-surface shadow-strong outline-none",
            "inset-x-0 bottom-0 rounded-t-xl p-5",
            "md:inset-auto md:top-1/2 md:left-1/2 md:w-100 md:max-w-[calc(100vw-2.5rem)] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-xl md:p-6",
            "transition-opacity duration-medium ease-standard",
            "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
          ].join(" ")}
        >
          <span className="mx-auto h-1 w-10 shrink-0 rounded-full bg-border md:hidden" />
          <div className="flex flex-col gap-2">
            <AlertDialog.Title className="text-title text-text">{title}</AlertDialog.Title>
            <AlertDialog.Description className="text-small text-text-muted">
              {description}
            </AlertDialog.Description>
          </div>
          <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
            <div className="flex-1 md:flex-none">
              <Button
                variant="secondary"
                fullWidth
                disabled={isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancelar
              </Button>
            </div>
            <div className="flex-1 md:flex-none">
              <Button
                variant="danger"
                fullWidth
                disabled={!isOnline}
                isLoading={isPending}
                loadingText={loadingLabel}
                onClick={onConfirm}
              >
                {confirmLabel}
              </Button>
            </div>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
