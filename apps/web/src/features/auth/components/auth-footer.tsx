import type { ReactNode } from "react";

type AuthFooterProps = {
  children: ReactNode;
};

export function AuthFooter({ children }: AuthFooterProps) {
  return <p className="mt-2 text-center text-small text-text-muted">{children}</p>;
}
