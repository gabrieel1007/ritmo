import { Toast as BaseToast } from "@base-ui/react/toast";
import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { useOnline } from "../lib/use-online";

type ToastVariant = "success" | "error";

type ShowToastOptions = {
  variant: ToastVariant;
  message: string;
  action?: { label: string; onClick: () => void; needsConnection?: boolean };
};

export const useToast = () => {
  const manager = BaseToast.useToastManager();

  return {
    show: ({ variant, message, action }: ShowToastOptions) =>
      manager.add({
        type: variant,
        description: message,
        timeout: 6000,
        actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
        data: { needsConnection: action?.needsConnection ?? true },
      }),
  };
};

function ToastList() {
  const { toasts, close } = BaseToast.useToastManager();
  const isOnline = useOnline();

  return (
    <>
      {toasts.map((toast) => {
        const Icon = toast.type === "error" ? CircleAlert : CircleCheck;

        return (
          <BaseToast.Root
            key={toast.id}
            toast={toast}
            className="flex w-full max-w-md items-center gap-3 rounded-md bg-surface px-4 py-3 text-small shadow-toast"
          >
            <Icon
              aria-hidden="true"
              className={`size-4 shrink-0 ${toast.type === "error" ? "text-danger" : "text-primary"}`}
              strokeWidth={1.5}
            />
            <BaseToast.Description className="min-w-0 flex-1 text-text">
              {toast.description}
            </BaseToast.Description>
            {toast.actionProps ? (
              <BaseToast.Action
                {...toast.actionProps}
                disabled={!isOnline && toast.data?.needsConnection !== false}
                onClick={(event) => {
                  toast.actionProps?.onClick?.(event);
                  close(toast.id);
                }}
                className="shrink-0 cursor-pointer rounded-sm text-small font-medium text-primary-text outline-none hover:underline focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:text-text-disabled disabled:no-underline"
              />
            ) : null}
          </BaseToast.Root>
        );
      })}
    </>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport className="fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-5">
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}
