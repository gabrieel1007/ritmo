import { TextSkeleton } from "../../../../components/skeleton/text-skeleton";
import { Skeleton } from "../../../../ui/skeleton";

export function WeekProgressSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-1.5 w-full" rounded="full" />
      <div className="flex items-center justify-between gap-4">
        <TextSkeleton width="w-64" />
        <TextSkeleton width="w-10" />
      </div>
    </div>
  );
}
