import { Button as BaseButton } from "@base-ui/react/button";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { Tooltip } from "./tooltip";

type IconButtonProps = Omit<
  ComponentProps<typeof BaseButton>,
  "className" | "children" | "aria-label"
> & {
  icon: LucideIcon;
  label: string;
  variant?: "filled" | "ghost";
};

export function IconButton({ icon: Icon, label, variant = "filled", ...props }: IconButtonProps) {
  return (
    <Tooltip label={label}>
      <BaseButton
        {...props}
        aria-label={label}
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-md text-text",
          variant === "filled" ? "bg-fill-1" : "",
          "outline-none transition-colors duration-quick ease-standard",
          "hover:shadow-[inset_0_0_0_999px_var(--color-tint-hover-soft)] active:shadow-[inset_0_0_0_999px_var(--color-tint-pressed)]",
          "focus-visible:ring-2 focus-visible:ring-focus",
          "cursor-pointer data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
        ].join(" ")}
      >
        <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
      </BaseButton>
    </Tooltip>
  );
}
