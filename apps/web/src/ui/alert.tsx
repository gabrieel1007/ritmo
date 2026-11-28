import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

type AlertVariant = "info" | "error" | "success";

const variants = {
  info: { icon: Info, container: "bg-fill-1 text-text", iconColor: "text-text-muted" },
  error: { icon: CircleAlert, container: "bg-danger-bg text-text", iconColor: "text-danger" },
  success: { icon: CircleCheck, container: "bg-primary-soft text-text", iconColor: "text-primary" },
} as const;

type AlertProps = {
  variant: AlertVariant;
  children: ReactNode;
};

export function Alert({ variant, children }: AlertProps) {
  const { icon: Icon, container, iconColor } = variants[variant];

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-md px-4 py-3 text-small ${container}`}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 size-4 shrink-0 ${iconColor}`}
        strokeWidth={1.5}
      />
      <p>{children}</p>
    </div>
  );
}
