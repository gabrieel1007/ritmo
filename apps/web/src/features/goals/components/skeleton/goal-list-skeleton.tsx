import { GoalRowSkeleton } from "./goal-row-skeleton";

const nameWidths = ["w-40", "w-56", "w-48", "w-32", "w-52", "w-44", "w-36"];

export function GoalListSkeleton() {
  return (
    <ul aria-busy="true" className="divide-y divide-divider border-b border-divider">
      {nameWidths.map((width) => (
        <GoalRowSkeleton key={width} width={width} />
      ))}
    </ul>
  );
}
