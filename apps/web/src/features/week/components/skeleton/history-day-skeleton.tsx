import { TextSkeleton } from "../../../../components/skeleton/text-skeleton";
import { HistoryItemSkeleton } from "./history-item-skeleton";

type HistoryDaySkeletonProps = {
  rows: string[];
};

export function HistoryDaySkeleton({ rows }: HistoryDaySkeletonProps) {
  return (
    <div className="flex flex-col gap-3">
      <TextSkeleton width="w-40" height="h-6" />
      <ul className="flex flex-col gap-2 lg:gap-3">
        {rows.map((width, index) => (
          <HistoryItemSkeleton key={`${width}-${index.toString()}`} width={width} />
        ))}
      </ul>
    </div>
  );
}
