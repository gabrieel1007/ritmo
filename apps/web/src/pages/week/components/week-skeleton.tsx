import { Skeleton } from "../../../components/ui/skeleton";

const chipWidths = [
  { id: "chip-1", width: "w-32" },
  { id: "chip-2", width: "w-40" },
  { id: "chip-3", width: "w-28" },
  { id: "chip-4", width: "w-36" },
  { id: "chip-5", width: "w-24" },
  { id: "chip-6", width: "w-40" },
  { id: "chip-7", width: "w-32" },
];
const historyWidths = [
  { id: "row-1", width: "w-full" },
  { id: "row-2", width: "w-full" },
  { id: "row-3", width: "w-5/6" },
  { id: "row-4", width: "w-full" },
  { id: "row-5", width: "w-4/5" },
  { id: "row-6", width: "w-full" },
];

export function WeekSkeleton() {
  return (
    <div className="flex flex-col gap-8 md:flex-row md:gap-10">
      <div className="flex flex-col gap-6 md:w-100 md:shrink-0">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-1.5 w-full" rounded="full" />
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-64" />
            <Skeleton className="h-5 w-10" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {chipWidths.map((chip) => (
            <Skeleton key={chip.id} className={`h-9 ${chip.width}`} rounded="full" />
          ))}
        </div>
      </div>

      <div className="hidden w-px shrink-0 bg-divider md:block" />

      <div className="flex flex-1 flex-col gap-6">
        <Skeleton className="h-6 w-32" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-5 w-40" />
          {historyWidths.map((row) => (
            <Skeleton key={row.id} className={`h-5 ${row.width}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
