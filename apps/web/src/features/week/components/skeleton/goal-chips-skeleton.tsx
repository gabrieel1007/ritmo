import { GoalChipSkeleton } from "./goal-chip-skeleton";

const chipWidths = ["w-32", "w-40", "w-28", "w-36", "w-24", "w-44", "w-30"];

export function GoalChipsSkeleton() {
  return (
    <div className="flex flex-wrap gap-2">
      {chipWidths.map((width) => (
        <GoalChipSkeleton key={width} width={width} />
      ))}
    </div>
  );
}
