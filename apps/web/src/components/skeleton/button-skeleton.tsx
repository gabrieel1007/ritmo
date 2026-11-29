import { Skeleton } from "../../ui/skeleton";

type ButtonSkeletonProps = {
  fullWidth?: boolean;
};

export function ButtonSkeleton({ fullWidth = false }: ButtonSkeletonProps) {
  return <Skeleton className={`h-11 ${fullWidth ? "w-full" : "w-36"}`} />;
}
