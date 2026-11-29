import { Skeleton } from "../../ui/skeleton";

type TextSkeletonProps = {
  width: string;
  height?: string;
};

export function TextSkeleton({ width, height = "h-5" }: TextSkeletonProps) {
  return <Skeleton className={`${height} ${width}`} />;
}
