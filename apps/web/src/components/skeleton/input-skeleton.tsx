import { Skeleton } from "../../ui/skeleton";

type InputSkeletonProps = {
  label: string;
};

export function InputSkeleton({ label }: InputSkeletonProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-small font-medium text-text">{label}</span>
      <Skeleton className="h-12 w-full" />
    </div>
  );
}
