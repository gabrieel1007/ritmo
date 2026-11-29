import type { ReactNode } from "react";

type AuthHeaderProps = {
  title: string;
  children?: ReactNode;
};

export function AuthHeader({ title, children }: AuthHeaderProps) {
  return (
    <header className="mb-2 flex flex-col gap-2">
      <h1 className="text-display text-text">{title}</h1>
      {children ? <p className="text-body text-text-muted">{children}</p> : null}
    </header>
  );
}
