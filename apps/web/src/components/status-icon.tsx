import type { LucideIcon } from "lucide-react";

type StatusIconVariant = "primary" | "danger";

const variantClasses: Record<StatusIconVariant, { container: string; icon: string }> = {
  primary: { container: "bg-primary-soft", icon: "text-primary" },
  danger: { container: "bg-danger-bg", icon: "text-danger" },
};

type StatusIconProps = {
  icon: LucideIcon;
  variant: StatusIconVariant;
};

export function StatusIcon({ icon: Icon, variant }: StatusIconProps) {
  const { container, icon } = variantClasses[variant];

  return (
    <div className={`flex size-14 shrink-0 items-center justify-center rounded-full ${container}`}>
      <Icon aria-hidden="true" className={`size-5 ${icon}`} strokeWidth={1.5} />
    </div>
  );
}
