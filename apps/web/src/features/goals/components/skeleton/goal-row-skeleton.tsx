import { IconButtonSkeleton } from "../../../../components/skeleton/icon-button-skeleton";
import { TextSkeleton } from "../../../../components/skeleton/text-skeleton";

type GoalRowSkeletonProps = {
  width: string;
};

export function GoalRowSkeleton({ width }: GoalRowSkeletonProps) {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <TextSkeleton width={width} height="h-6" />
        <TextSkeleton width="w-32" />
      </div>
      <div className="flex min-w-24 shrink-0 items-center justify-end gap-2">
        <IconButtonSkeleton />
        <IconButtonSkeleton />
      </div>
    </li>
  );
}
