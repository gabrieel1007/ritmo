import type { GoalProgressResponse } from "@ritmo/schemas";
import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { IconButton } from "../../../components/ui/icon-button";

type GoalRowProps = {
  goal: GoalProgressResponse;
  disabled?: boolean;
  onEdit?: (goal: GoalProgressResponse) => void;
  onDelete?: (goal: GoalProgressResponse) => void;
  actions?: ReactNode;
};

const progressText = (goal: GoalProgressResponse) =>
  goal.isCompleted
    ? `${goal.completedCount} de ${goal.weeklyFrequency} · semana fechada`
    : `${goal.completedCount} de ${goal.weeklyFrequency} vezes nesta semana`;

export function GoalRow({ goal, disabled = false, onEdit, onDelete, actions }: GoalRowProps) {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="flex min-w-0 flex-col gap-1">
        <p className="truncate text-body font-medium text-text">{goal.title}</p>
        <p className="text-small text-text-muted">{progressText(goal)}</p>
      </div>
      <div className="flex min-w-24 shrink-0 items-center justify-end gap-2">
        {onEdit ? (
          <IconButton
            icon={Pencil}
            label={`Editar ${goal.title}`}
            disabled={disabled}
            onClick={() => onEdit(goal)}
          />
        ) : null}
        {onDelete ? (
          <IconButton
            icon={Trash2}
            label={`Excluir ${goal.title}`}
            disabled={disabled}
            onClick={() => onDelete(goal)}
          />
        ) : null}
        {actions}
      </div>
    </li>
  );
}
