import type { WeekResponse } from "@ritmo/schemas";
import { formatWeekRange } from "../lib/dates";
import { WeekRangeSkeleton } from "./skeleton/week-range-skeleton";

type WeekRangeProps = {
  week: WeekResponse | undefined;
};

export function WeekRange({ week }: WeekRangeProps) {
  if (!week) return <WeekRangeSkeleton />;

  return (
    <span className="truncate text-title text-text">
      {formatWeekRange(week.weekStart, week.weekEnd)}
    </span>
  );
}
