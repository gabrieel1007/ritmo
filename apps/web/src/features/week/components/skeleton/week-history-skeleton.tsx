import { HistoryDaySkeleton } from "./history-day-skeleton";

const historyDays = [
  { id: "day-1", rows: ["w-full", "w-5/6", "w-full"] },
  { id: "day-2", rows: ["w-4/5", "w-full", "w-5/6"] },
];

export function WeekHistorySkeleton() {
  return (
    <div className="flex flex-col gap-6">
      {historyDays.map((day) => (
        <HistoryDaySkeleton key={day.id} rows={day.rows} />
      ))}
    </div>
  );
}
