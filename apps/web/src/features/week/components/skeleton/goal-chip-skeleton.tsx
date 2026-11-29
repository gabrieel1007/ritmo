import { Skeleton } from "../../../../ui/skeleton";

type GoalChipSkeletonProps = {
  width: string;
};

export function GoalChipSkeleton({ width }: GoalChipSkeletonProps) {
  return <Skeleton className={`h-9 ${width}`} rounded="full" />;
}
