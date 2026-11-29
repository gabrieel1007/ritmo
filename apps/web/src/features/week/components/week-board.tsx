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
    <div className="flex flex-col gap-8 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-16">
      <div className="flex flex-col gap-6 lg:min-h-0 lg:w-100 lg:shrink-0">
        <div className="flex shrink-0 flex-col gap-6">
          <WeekProgress summary={week.summary} nextWeekStart={week.nextWeekStart} />
          <div className="h-px bg-divider" />
        </div>
        <div className="flex flex-col gap-6 lg:min-h-0 lg:overflow-y-auto lg:*:shrink-0">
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
      </div>

      <div className="hidden w-px shrink-0 bg-divider lg:block" />

      <WeekHistory history={week.history} today={week.today} disabled={offline} onUndo={onUndo} />
    </div>
  );
}
