import type { GoalProgressResponse } from "@ritmo/schemas";
import type { ReactNode } from "react";

type GoalRowProps = {
  goal: GoalProgressResponse;
  actions?: ReactNode;
};

const progressText = (goal: GoalProgressResponse) =>
  goal.isCompleted
    ? `${goal.completedCount} de ${goal.weeklyFrequency} · semana fechada`
    : `${goal.completedCount} de ${goal.weeklyFrequency} vezes nesta semana`;

export function GoalRow({ goal, actions }: GoalRowProps) {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-body font-medium text-text">{goal.title}</p>
        <p className="text-small text-text-muted">{progressText(goal)}</p>
      </div>
      <div className="flex min-w-24 shrink-0 items-center justify-end gap-2">{actions}</div>
    </li>
  );
}
