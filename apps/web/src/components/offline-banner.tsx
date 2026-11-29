import type { ReactNode } from "react";
import { Alert } from "../ui/alert";

type OfflineBannerProps = {
  children: ReactNode;
};

export function OfflineBanner({ children }: OfflineBannerProps) {
  return <Alert variant="info">{children}</Alert>;
}
