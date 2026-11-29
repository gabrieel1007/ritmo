import { TextLink } from "../../../../ui/text-link";
import { GoalChipsSkeleton } from "./goal-chips-skeleton";
import { WeekHistorySkeleton } from "./week-history-skeleton";
import { WeekProgressSkeleton } from "./week-progress-skeleton";

export function WeekSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-8 lg:flex-row lg:gap-16">
      <div className="flex flex-col gap-6 lg:w-100 lg:shrink-0">
        <WeekProgressSkeleton />
        <div className="h-px bg-divider" />
        <GoalChipsSkeleton />
        <TextLink to="/metas" variant="muted" layoutClassName="w-fit">
          Gerenciar metas
        </TextLink>
      </div>

      <div className="hidden w-px shrink-0 bg-divider lg:block" />

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <h2 className="text-title text-text">Sua semana</h2>
        <WeekHistorySkeleton />
      </div>
    </div>
  );
}
