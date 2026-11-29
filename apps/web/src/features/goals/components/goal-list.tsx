import type { GoalProgressResponse } from "@ritmo/schemas";
import { GoalRow } from "./goal-row";

type GoalListProps = {
  goals: GoalProgressResponse[];
  disabled: boolean;
  onEdit: (goal: GoalProgressResponse) => void;
  onDelete: (goal: GoalProgressResponse) => void;
};

export function GoalList({ goals, disabled, onEdit, onDelete }: GoalListProps) {
  if (goals.length === 0) {
    return <p className="text-body text-text-muted">Você ainda não tem metas.</p>;
  }

  return (
    <ul className="divide-y divide-divider border-b border-divider">
      {goals.map((goal) => (
        <GoalRow
          key={goal.id}
          goal={goal}
          disabled={disabled}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
