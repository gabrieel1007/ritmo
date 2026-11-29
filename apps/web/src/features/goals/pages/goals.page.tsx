import type { GoalProgressResponse } from "@ritmo/schemas";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { goalsQueryOptions } from "../../../api/goals";
import { useOnline } from "../../../lib/use-online";
import { DeleteGoalDialog } from "../components/delete-goal-dialog";
import { EditGoalDrawer } from "../components/edit-goal-drawer";
import { GoalList } from "../components/goal-list";
import { GoalsHeading } from "../components/goals-heading";
import { GoalsLoadError } from "../components/goals-load-error";
import { GoalsOfflineBanner } from "../components/goals-offline-banner";
import { GoalsSummary } from "../components/goals-summary";
import { GoalListSkeleton } from "../components/skeleton/goal-list-skeleton";

export function GoalsPage() {
  const goalsQuery = useQuery(goalsQueryOptions);
  const isOnline = useOnline();
  const [editingGoal, setEditingGoal] = useState<GoalProgressResponse | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<GoalProgressResponse | null>(null);

  const isLoading = goalsQuery.isPending && isOnline;
  const data = goalsQuery.data;

  return (
    <>
      {isOnline ? null : <GoalsOfflineBanner />}
      <div className="flex flex-col gap-8 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-16">
        <div className="flex flex-col gap-4 lg:w-100 lg:shrink-0">
          <GoalsHeading />
          <GoalsSummary summary={data?.summary} isLoading={isLoading} />
        </div>

        <div className="hidden w-px shrink-0 bg-divider lg:block" />

        <div className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-y-auto lg:*:shrink-0">
          {isLoading ? (
            <GoalListSkeleton />
          ) : !data ? (
            <GoalsLoadError disabled={!isOnline} onRetry={() => goalsQuery.refetch()} />
          ) : (
            <GoalList
              goals={data.goals}
              disabled={!isOnline}
              onEdit={setEditingGoal}
              onDelete={setDeletingGoal}
            />
          )}
        </div>

        <EditGoalDrawer goal={editingGoal} onOpenChange={(next) => next || setEditingGoal(null)} />
        <DeleteGoalDialog
          goal={deletingGoal}
          onOpenChange={(next) => next || setDeletingGoal(null)}
        />
      </div>
    </>
  );
}
