import { useQuery } from "@tanstack/react-query";
import { getWeekFetchedAt, weekQueryOptions } from "../../../api/week";
import { useOnline } from "../../../lib/use-online";
import { FirstGoalEmpty } from "../components/first-goal-empty";
import { WeekSkeleton } from "../components/skeleton/week-skeleton";
import { WeekBoard } from "../components/week-board";
import { WeekLoadError } from "../components/week-load-error";
import { WeekOfflineBanner } from "../components/week-offline-banner";
import { useMarkGoal } from "../hooks/use-mark-goal";
import { useUndoCompletion } from "../hooks/use-undo-completion";

export function WeekPage() {
  const weekQuery = useQuery(weekQueryOptions);
  const isOnline = useOnline();
  const { undo, undoItem } = useUndoCompletion();
  const { markGoal, pendingGoalIds } = useMarkGoal(undo);

  const week = weekQuery.data;
  if (!week && weekQuery.isPending && isOnline) return <WeekSkeleton />;

  const fetchedAt = getWeekFetchedAt();
  const savedAt = week && fetchedAt > 0 ? fetchedAt : null;

  return (
    <>
      {isOnline ? null : <WeekOfflineBanner savedAt={savedAt} />}
      {!week ? (
        <WeekLoadError disabled={!isOnline} onRetry={() => weekQuery.refetch()} />
      ) : week.goals.length === 0 ? (
        <FirstGoalEmpty disabled={!isOnline} />
      ) : (
        <WeekBoard
          week={week}
          pendingGoalIds={pendingGoalIds}
          offline={!isOnline}
          onMark={markGoal}
          onUndo={undoItem}
        />
      )}
    </>
  );
}
