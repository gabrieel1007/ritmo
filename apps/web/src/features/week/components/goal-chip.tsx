import type { GoalProgressResponse } from "@ritmo/schemas";
import { Check, Plus } from "lucide-react";
import { Tooltip } from "../../../ui/tooltip";

type GoalChipProps = {
  goal: GoalProgressResponse;
  disabled?: boolean;
  offline?: boolean;
  onMark: (goal: GoalProgressResponse) => void;
};

export function GoalChip({ goal, disabled = false, offline = false, onMark }: GoalChipProps) {
  const isDone = goal.isCompleted || goal.doneToday;
  const isBlocked = isDone || disabled || offline;
  const isOfflineDisabled = offline && !isDone;

  const stateClasses = goal.isCompleted
    ? "border-transparent bg-fill-1"
    : goal.doneToday
      ? "border border-border"
      : "border border-dashed border-border bg-surface";

  return (
    <Tooltip label={goal.title}>
      <button
        type="button"
        disabled={isBlocked}
        aria-label={`Marcar ${goal.title}, ${goal.completedCount} de ${goal.weeklyFrequency}`}
        onClick={() => onMark(goal)}
        className={[
          "inline-flex h-9 max-w-full items-center gap-2 rounded-full px-4 text-small",
          isOfflineDisabled ? "text-text-disabled" : "text-text",
          "outline-none transition-colors duration-quick ease-standard focus-visible:ring-2 focus-visible:ring-focus",
          stateClasses,
          isBlocked ? "cursor-not-allowed" : "cursor-pointer hover:border-border-hover",
        ].join(" ")}
      >
        {isDone ? (
          <Check aria-hidden="true" className="size-4 shrink-0 text-primary" strokeWidth={1.5} />
        ) : (
          <Plus
            aria-hidden="true"
            className={`size-4 shrink-0 ${isOfflineDisabled ? "text-text-disabled" : "text-text-muted"}`}
            strokeWidth={1.5}
          />
        )}
        <span className="max-w-[200px] truncate">{goal.title}</span>
        <span
          className={
            goal.isCompleted
              ? "ml-0.5 text-caption text-primary"
              : isOfflineDisabled
                ? "ml-0.5 text-caption text-text-disabled"
                : "ml-0.5 text-caption text-text-muted"
          }
        >
          {goal.completedCount}/{goal.weeklyFrequency}
        </span>
      </button>
    </Tooltip>
  );
}
