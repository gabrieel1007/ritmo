import type { HistoryItemResponse } from "@ritmo/schemas";
import { CircleCheck } from "lucide-react";
import { OPTIMISTIC_PREFIX } from "../../../api/goals";
import { formatTime } from "../../../lib/dates";

type HistoryItemProps = {
  item: HistoryItemResponse;
  disabled?: boolean;
  onUndo: (item: HistoryItemResponse) => void;
};

export function HistoryItem({ item, disabled = false, onUndo }: HistoryItemProps) {
  const isSaving = item.id.startsWith(OPTIMISTIC_PREFIX);

  return (
    <li className="flex items-center gap-2 text-small lg:gap-3 lg:text-body">
      <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-primary" strokeWidth={1.5} />

      <p className="hidden min-w-0 items-center gap-1.5 text-text-muted lg:flex">
        <span>Você completou</span>
        <span className="max-w-[170px] truncate font-medium text-text">{item.goalTitle}</span>
        <span>às {formatTime(item.completedAt)}</span>
      </p>

      <p className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
        <span className="min-w-0 flex-1 truncate font-medium text-text">{item.goalTitle}</span>
        <span className="shrink-0 text-text-muted">{formatTime(item.completedAt)}</span>
      </p>

      <button
        type="button"
        disabled={isSaving || disabled}
        onClick={() => onUndo(item)}
        className="shrink-0 cursor-pointer rounded-sm text-caption text-text-muted underline underline-offset-2 outline-none transition-colors duration-quick ease-standard hover:text-text focus-visible:ring-2 focus-visible:ring-focus disabled:cursor-not-allowed disabled:text-text-disabled disabled:hover:text-text-disabled"
      >
        Desfazer
      </button>
    </li>
  );
}
