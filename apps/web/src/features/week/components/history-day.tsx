import type { HistoryItemResponse } from "@ritmo/schemas";
import { formatDayHeading } from "../../../lib/dates";
import { HistoryItem } from "./history-item";

type HistoryDayProps = {
  day: string;
  today: string;
  items: HistoryItemResponse[];
  disabled?: boolean;
  onUndo: (item: HistoryItemResponse) => void;
};

export function HistoryDay({ day, today, items, disabled = false, onUndo }: HistoryDayProps) {
  const heading = formatDayHeading(day, today);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <h3 className="text-title-sm text-text">{heading.label}</h3>
        <span className="text-caption text-text-muted">({heading.date})</span>
      </div>
      <ul className="flex flex-col gap-2 md:gap-3">
        {items.map((item) => (
          <HistoryItem key={item.id} item={item} disabled={disabled} onUndo={onUndo} />
        ))}
      </ul>
    </div>
  );
}
