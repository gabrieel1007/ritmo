import type { GoalProgressResponse, HistoryItemResponse, WeekResponse } from "@ritmo/schemas";
import { TextLink } from "../../../ui/text-link";
import { GoalChips } from "./goal-chips";
import { WeekHistory } from "./week-history";
import { WeekProgress } from "./week-progress";

type WeekBoardProps = {
  week: WeekResponse;
  pendingGoalIds: string[];
  offline: boolean;
  onMark: (goal: GoalProgressResponse) => void;
  onUndo: (item: HistoryItemResponse) => void;
};

export function WeekBoard({ week, pendingGoalIds, offline, onMark, onUndo }: WeekBoardProps) {
  return (
    <div className="flex flex-col gap-8 md:flex-row md:gap-16">
      <div className="flex flex-col gap-6 md:w-100 md:shrink-0">
        <WeekProgress summary={week.summary} nextWeekStart={week.nextWeekStart} />
        <div className="h-px bg-divider" />
        <GoalChips
          goals={week.goals}
          pendingGoalIds={pendingGoalIds}
          offline={offline}
          onMark={onMark}
        />
        <TextLink to="/metas" variant="muted" layoutClassName="w-fit">
          Gerenciar metas
        </TextLink>
      </div>

      <div className="hidden w-px shrink-0 bg-divider md:block" />

      <WeekHistory history={week.history} today={week.today} disabled={offline} onUndo={onUndo} />
    </div>
  );
}
