import type { ReactNode } from "react";
import { Logo } from "./logo";

type AppHeaderProps = {
  hiddenOnMobile: boolean;
  iconOnlyLogo: boolean;
  title: ReactNode;
  actions: ReactNode;
};

export function AppHeader({ hiddenOnMobile, iconOnlyLogo, title, actions }: AppHeaderProps) {
  return (
    <header
      className={[
        "mx-auto w-full max-w-260 items-center justify-between px-5 pt-10 md:flex md:px-0",
        hiddenOnMobile ? "hidden" : "flex",
      ].join(" ")}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Logo iconOnly={iconOnlyLogo} />
        {title}
      </div>

      <div className="flex shrink-0 items-center gap-3">{actions}</div>
    </header>
  );
}
