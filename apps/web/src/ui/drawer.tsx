import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { IconButton } from "./icon-button";

type DrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  initialFocus?: ComponentProps<typeof Dialog.Popup>["initialFocus"];
  children: ReactNode;
};

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  initialFocus,
  children,
}: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-overlay transition-opacity duration-medium ease-standard data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <Dialog.Popup
          initialFocus={initialFocus}
          className={[
            "fixed right-0 bottom-0 left-0 z-50 flex max-h-[85dvh] flex-col rounded-t-xl bg-surface shadow-strong outline-none",
            "transition-transform duration-medium ease-standard",
            "data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
            "md:top-0 md:bottom-0 md:left-auto md:h-dvh md:max-h-none md:w-100 md:rounded-none",
            "md:data-[starting-style]:translate-y-0 md:data-[starting-style]:translate-x-full",
            "md:data-[ending-style]:translate-y-0 md:data-[ending-style]:translate-x-full",
          ].join(" ")}
        >
          <span className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-border md:hidden" />
          <div className="flex items-start justify-between gap-4 px-5 pt-4 md:px-8 md:pt-8">
            <div className="flex flex-col gap-2">
              <Dialog.Title className="text-title text-text">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="text-small text-text-muted">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            <IconButton
              icon={X}
              label="Fechar"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            />
          </div>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
