import { Button as BaseButton } from "@base-ui/react/button";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";

const variantClasses: Record<ButtonVariant, { normal: string; disabled: string }> = {
  primary: {
    normal: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed",
    disabled: "bg-fill-1 text-text-disabled",
  },
  secondary: {
    normal:
      "bg-fill-1 text-text hover:shadow-[inset_0_0_0_999px_var(--color-tint-hover-soft)] active:shadow-[inset_0_0_0_999px_var(--color-tint-pressed)]",
    disabled: "bg-fill-1 text-text-disabled",
  },
  ghost: {
    normal: "text-text hover:bg-tint-hover-soft active:bg-tint-pressed",
    disabled: "text-text-disabled",
  },
  outline: {
    normal:
      "border border-border bg-surface text-text hover:border-border-hover active:bg-tint-pressed",
    disabled: "border border-border bg-surface text-text-disabled",
  },
  danger: {
    normal: "bg-danger text-on-primary active:opacity-90",
    disabled: "bg-fill-1 text-text-disabled",
  },
};

type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "children"> & {
  variant?: ButtonVariant;
  isLoading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  isLoading = false,
  loadingText,
  icon,
  fullWidth = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      {...props}
      disabled={disabled || isLoading}
      focusableWhenDisabled={isLoading}
      aria-busy={isLoading || undefined}
      className={[
        "inline-flex h-11 items-center justify-center gap-2 rounded-md px-4 text-small font-medium",
        "outline-none transition-colors duration-quick ease-standard focus-visible:ring-2 focus-visible:ring-focus",
        "cursor-pointer data-disabled:cursor-not-allowed",
        fullWidth ? "w-full" : "",
        variantClasses[variant][disabled ? "disabled" : "normal"],
      ].join(" ")}
    >
      {isLoading ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" strokeWidth={1.5} />
      ) : (
        icon
      )}
      {isLoading && loadingText ? loadingText : children}
    </BaseButton>
  );
}
