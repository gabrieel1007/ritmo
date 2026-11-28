import type { GoalProgressResponse, HistoryItemResponse, WeekResponse } from "@ritmo/schemas";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, Plus } from "lucide-react";
import { useState } from "react";
import { useCreateGoal } from "../../components/create-goal-drawer";
import { OfflineBanner } from "../../components/offline-banner";
import { StatusIcon } from "../../components/status-icon";
import { Alert } from "../../components/ui/alert";
import { Button } from "../../components/ui/button";
import { ProgressBar } from "../../components/ui/progress-bar";
import { TextLink } from "../../components/ui/text-link";
import { useToast } from "../../components/ui/toast";
import { ApiError } from "../../lib/api/client";
import { completeGoal, OPTIMISTIC_PREFIX, undoCompletion } from "../../lib/api/goals";
import { queryKeys } from "../../lib/api/query-keys";
import { getWeekFetchedAt, weekQueryOptions } from "../../lib/api/week";
import { formatNextWeekStart, formatTime } from "../../lib/dates";
import { useOnline } from "../../lib/use-online";
import { summarizeGoals } from "../../lib/week-cache";
import { FirstGoalIllustration } from "./components/first-goal-illustration";
import { GoalChip } from "./components/goal-chip";
import { HistoryDay } from "./components/history-day";
import { WeekSkeleton } from "./components/week-skeleton";

const withMarkedGoal = (
  week: WeekResponse,
  goal: GoalProgressResponse,
  optimisticId: string,
): WeekResponse => {
  const goals = week.goals.map((current) =>
    current.id === goal.id
      ? {
          ...current,
          completedCount: current.completedCount + 1,
          doneToday: true,
          isCompleted: current.completedCount + 1 >= current.weeklyFrequency,
        }
      : current,
  );
  const completion: HistoryItemResponse = {
    id: optimisticId,
    goalId: goal.id,
    goalTitle: goal.title,
    completedOn: week.today,
    completedAt: new Date(),
  };
  return { ...week, goals, summary: summarizeGoals(goals), history: [completion, ...week.history] };
};

const withRemovedCompletion = (
  week: WeekResponse,
  goalId: string,
  completionId: string,
): WeekResponse => {
  const removed = week.history.find((item) => item.id === completionId);
  const goals = week.goals.map((goal) => {
    if (goal.id !== goalId) return goal;
    const completedCount = Math.max(0, goal.completedCount - 1);
    return {
      ...goal,
      completedCount,
      doneToday: removed?.completedOn === week.today ? false : goal.doneToday,
      isCompleted: completedCount >= goal.weeklyFrequency,
    };
  });
  return {
    ...week,
    goals,
    summary: summarizeGoals(goals),
    history: week.history.filter((item) => item.id !== completionId),
  };
};

const groupHistory = (history: HistoryItemResponse[]) => {
  const byDay = new Map<string, HistoryItemResponse[]>();
  for (const item of history) {
    const items = byDay.get(item.completedOn);
    if (items) items.push(item);
    else byDay.set(item.completedOn, [item]);
  }
  return [...byDay.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([day, items]) => ({
      day,
      items: [...items].sort(
        (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
      ),
    }));
};

export function WeekPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { open: openCreateGoal } = useCreateGoal();
  const weekQuery = useQuery(weekQueryOptions);
  const isOnline = useOnline();
  const [pendingGoalIds, setPendingGoalIds] = useState<string[]>([]);

  const markMutation = useMutation({
    mutationFn: (goal: GoalProgressResponse) => completeGoal(goal.id),
    onMutate: async (goal) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.week });
      const previous = queryClient.getQueryData<WeekResponse>(queryKeys.week);
      const optimisticId = `${OPTIMISTIC_PREFIX}${goal.id}`;
      setPendingGoalIds((ids) => [...ids, goal.id]);
      if (previous) {
        queryClient.setQueryData(queryKeys.week, withMarkedGoal(previous, goal, optimisticId));
      }
      return { previous, optimisticId };
    },
    onSuccess: (result, _goal, context) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) => {
        if (!current) return current;
        const item: HistoryItemResponse = {
          ...result.completion,
          goalTitle: result.goal.title,
        };
        return {
          ...current,
          goals: current.goals.map((goal) => (goal.id === result.goal.id ? result.goal : goal)),
          summary: result.summary,
          history: [item, ...current.history.filter((entry) => entry.id !== context.optimisticId)],
        };
      });

      const goalId = result.goal.id;
      const completionId = result.completion.id;
      const message = result.goal.isCompleted
        ? `"${result.goal.title}" fechada nesta semana`
        : `"${result.goal.title}" concluída · ${result.goal.completedCount} de ${result.goal.weeklyFrequency}`;

      toast.show({
        variant: "success",
        message,
        action: {
          label: "Desfazer",
          onClick: () => undoMutation.mutate({ goalId, completionId }),
        },
      });
    },
    onError: (error, goal, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.week, context.previous);

      const apiError = error instanceof ApiError ? error : null;
      if (apiError?.code === "GOAL_ALREADY_COMPLETED") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        toast.show({
          variant: "error",
          message: `Você já completou "${goal.title}" ${goal.weeklyFrequency}x nesta semana.`,
          action: { label: "Entendi", onClick: () => undefined, needsConnection: false },
        });
        return;
      }
      if (apiError?.code === "ALREADY_DONE_TODAY" || apiError?.code === "GOAL_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        return;
      }
      toast.show({
        variant: "error",
        message: `Não deu pra marcar "${goal.title}". Tente de novo.`,
        action: { label: "Tentar de novo", onClick: () => markMutation.mutate(goal) },
      });
    },
    onSettled: (_data, _error, goal) => {
      setPendingGoalIds((ids) => ids.filter((id) => id !== goal.id));
    },
  });

  const undoMutation = useMutation({
    mutationFn: ({ goalId, completionId }: { goalId: string; completionId: string }) =>
      undoCompletion(goalId, completionId),
    onMutate: async ({ goalId, completionId }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.week });
      const previous = queryClient.getQueryData<WeekResponse>(queryKeys.week);
      if (previous) {
        queryClient.setQueryData(
          queryKeys.week,
          withRemovedCompletion(previous, goalId, completionId),
        );
      }
      return { previous };
    },
    onSuccess: (result) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) => {
        if (!current) return current;
        return {
          ...current,
          goals: current.goals.map((goal) => (goal.id === result.goal.id ? result.goal : goal)),
          summary: result.summary,
        };
      });
    },
    onError: (error, variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.week, context.previous);
      if (error instanceof ApiError && error.code === "COMPLETION_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.week });
        return;
      }
      toast.show({
        variant: "error",
        message: "Não deu pra desfazer. Tente de novo.",
        action: { label: "Tentar de novo", onClick: () => undoMutation.mutate(variables) },
      });
    },
  });

  const markGoal = (goal: GoalProgressResponse) => {
    if (!isOnline || pendingGoalIds.includes(goal.id)) return;
    markMutation.mutate(goal);
  };

  const undoItem = (item: HistoryItemResponse) => {
    if (!isOnline) return;
    undoMutation.mutate({ goalId: item.goalId, completionId: item.id });
  };

  const week = weekQuery.data;
  const fetchedAt = getWeekFetchedAt();
  const hasSavedData = week !== undefined && fetchedAt > 0;
  const offlineBanner = !isOnline ? (
    <OfflineBanner>
      {hasSavedData ? (
        <>
          Você está sem conexão. Mostrando o que foi salvo às{" "}
          <strong className="font-medium">{formatTime(new Date(fetchedAt))}</strong>. Dá pra marcar
          metas de novo quando a conexão voltar.
        </>
      ) : (
        <>Você está sem conexão. Dá pra marcar metas de novo quando a conexão voltar.</>
      )}
    </OfflineBanner>
  ) : null;

  if (!week) {
    if (weekQuery.isPending && isOnline) return <WeekSkeleton />;

    return (
      <>
        {offlineBanner}
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <StatusIcon icon={CircleAlert} variant="danger" />
          <div className="flex flex-col gap-2">
            <h2 className="text-title text-text">Não deu pra carregar sua semana</h2>
            <p className="max-w-md text-body text-text-muted">
              Pode ser a conexão ou um problema nosso. Suas metas estão salvas.
            </p>
          </div>
          <Button variant="secondary" disabled={!isOnline} onClick={() => weekQuery.refetch()}>
            Tentar de novo
          </Button>
        </div>
      </>
    );
  }

  if (week.goals.length === 0) {
    return (
      <>
        {offlineBanner}
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
          <FirstGoalIllustration />
          <div className="flex flex-col gap-2">
            <h2 className="text-title text-text">Sua semana começa aqui</h2>
            <p className="max-w-md text-body text-text-muted">
              Cadastre uma atividade que te faz bem e quantas vezes por semana você quer fazer.
            </p>
          </div>
          <Button
            icon={<Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />}
            disabled={!isOnline}
            onClick={openCreateGoal}
          >
            Cadastrar primeira meta
          </Button>
        </div>
      </>
    );
  }

  const days = groupHistory(week.history);

  return (
    <>
      {offlineBanner}
      <div className="flex flex-col gap-8 md:flex-row md:gap-10">
        <div className="flex flex-col gap-6 md:w-100 md:shrink-0">
          <div className="flex flex-col gap-3">
            <ProgressBar
              value={week.summary.percentage}
              label={`Você completou ${week.summary.completed} de ${week.summary.total} vezes nesta semana.`}
            />
            <div className="flex items-center justify-between gap-4 text-small">
              <p className="text-text-muted">
                Você completou <span className="text-text">{week.summary.completed}</span> de{" "}
                <span className="text-text">{week.summary.total}</span> vezes nesta semana.
              </p>
              <span className="shrink-0 text-text-muted">{week.summary.percentage}%</span>
            </div>
          </div>

          {week.summary.isClosed ? (
            <Alert variant="success">
              <strong className="font-medium">Semana fechada</strong> — Você completou as{" "}
              {week.summary.total} vezes que planejou. A próxima semana começa{" "}
              {formatNextWeekStart(week.nextWeekStart)}.
            </Alert>
          ) : null}

          <div className="h-px bg-divider" />

          <div className="flex flex-wrap gap-2">
            {week.goals.map((goal) => (
              <GoalChip
                key={goal.id}
                goal={goal}
                disabled={pendingGoalIds.includes(goal.id)}
                offline={!isOnline}
                onMark={markGoal}
              />
            ))}
          </div>

          <TextLink to="/metas" variant="muted" layoutClassName="w-fit">
            Gerenciar metas
          </TextLink>
        </div>

        <div className="hidden w-px shrink-0 bg-divider md:block" />

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <h2 className="text-title text-text">Sua semana</h2>

          {days.length === 0 ? (
            <p className="text-body text-text-muted">
              Você ainda não completou nenhuma meta nesta semana. Quando fizer uma, toque nela aqui
              em cima.
            </p>
          ) : (
            <div className="flex flex-col gap-6">
              {days.map((group) => (
                <HistoryDay
                  key={group.day}
                  day={group.day}
                  today={week.today}
                  items={group.items}
                  disabled={!isOnline}
                  onUndo={undoItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
