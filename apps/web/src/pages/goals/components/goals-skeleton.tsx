import { Skeleton } from "../../../components/ui/skeleton";

const nameWidths = ["w-40", "w-56", "w-48", "w-32", "w-52", "w-44", "w-36"];

export function GoalsSkeleton() {
  return (
    <ul>
      {nameWidths.map((width) => (
        <li key={width} className="flex items-center justify-between gap-4 py-4">
          <div className="flex min-w-0 flex-col gap-2">
            <Skeleton className={`h-5 ${width}`} />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="size-11" />
            <Skeleton className="size-11" />
          </div>
        </li>
      ))}
    </ul>
  );
}
