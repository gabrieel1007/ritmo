import type { HistoryItemResponse } from "@ritmo/schemas";
import { groupHistory } from "../lib/group-history";
import { HistoryDay } from "./history-day";

type WeekHistoryProps = {
  history: HistoryItemResponse[];
  today: string;
  disabled: boolean;
  onUndo: (item: HistoryItemResponse) => void;
};

export function WeekHistory({ history, today, disabled, onUndo }: WeekHistoryProps) {
  const days = groupHistory(history);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-6 lg:min-h-0">
      <h2 className="text-title text-text">Sua semana</h2>

      {days.length === 0 ? (
        <p className="text-body text-text-muted">
          Você ainda não completou nenhuma meta nesta semana. Quando fizer uma, toque nela aqui em
          cima.
        </p>
      ) : (
        <div className="flex flex-col gap-6 lg:min-h-0 lg:overflow-y-auto lg:*:shrink-0">
          {days.map((group) => (
            <HistoryDay
              key={group.day}
              day={group.day}
              today={today}
              items={group.items}
              disabled={disabled}
              onUndo={onUndo}
            />
          ))}
        </div>
      )}
    </div>
  );
}
