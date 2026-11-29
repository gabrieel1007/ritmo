import type { GoalProgressResponse } from "@ritmo/schemas";
import { GoalChip } from "./goal-chip";

type GoalChipsProps = {
  goals: GoalProgressResponse[];
  pendingGoalIds: string[];
  offline: boolean;
  onMark: (goal: GoalProgressResponse) => void;
};

export function GoalChips({ goals, pendingGoalIds, offline, onMark }: GoalChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {goals.map((goal) => (
        <GoalChip
          key={goal.id}
          goal={goal}
          disabled={pendingGoalIds.includes(goal.id)}
          offline={offline}
          onMark={onMark}
        />
      ))}
    </div>
  );
}
