import { TextSkeleton } from "../../../../components/skeleton/text-skeleton";

type HistoryItemSkeletonProps = {
  width: string;
};

export function HistoryItemSkeleton({ width }: HistoryItemSkeletonProps) {
  return (
    <li>
      <TextSkeleton width={width} />
    </li>
  );
}
