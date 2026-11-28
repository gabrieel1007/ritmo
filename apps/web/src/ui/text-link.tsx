import type { ReactNode } from "react";
import { Link, type LinkProps } from "react-router";

type TextLinkVariant = "primary" | "muted" | "inherit" | "back";

const variantClasses: Record<TextLinkVariant, string> = {
  primary: "text-primary-text underline",
  muted: "text-small text-text-muted underline hover:text-text",
  inherit: "underline",
  back: "inline-flex w-fit items-center gap-2 text-small text-text-muted hover:text-text",
};

type TextLinkProps = Omit<LinkProps, "className" | "children"> & {
  variant?: TextLinkVariant;
  layoutClassName?: string;
  children: ReactNode;
};

export function TextLink({
  variant = "primary",
  layoutClassName = "",
  children,
  ...props
}: TextLinkProps) {
  return (
    <Link
      {...props}
      className={[
        "rounded-sm outline-none transition-colors duration-quick ease-standard",
        "focus-visible:ring-2 focus-visible:ring-focus",
        variantClasses[variant],
        layoutClassName,
      ].join(" ")}
    >
      {children}
    </Link>
  );
}
