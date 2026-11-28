import type { GoalProgressResponse, GoalsListResponse, UpdateGoalDto } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { GoalForm } from "../../../components/goal-form";
import { Alert } from "../../../components/ui/alert";
import { Drawer } from "../../../components/ui/drawer";
import { useToast } from "../../../components/ui/toast";
import { ApiError } from "../../../lib/api/client";
import { updateGoal } from "../../../lib/api/goals";
import { queryKeys } from "../../../lib/api/query-keys";
import { useOnline } from "../../../lib/use-online";

type EditGoalValues = {
  title: string;
  weeklyFrequency: number;
};

type EditGoalDrawerProps = {
  goal: GoalProgressResponse | null;
  onOpenChange: (open: boolean) => void;
};

export function EditGoalDrawer({ goal, onOpenChange }: EditGoalDrawerProps) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();
  const [values, setValues] = useState<EditGoalValues | null>(null);
  const [takenTitle, setTakenTitle] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: ({ goalId, input }: { goalId: string; input: UpdateGoalDto }) =>
      updateGoal(goalId, input),
    onSuccess: (result) => {
      queryClient.setQueryData<GoalsListResponse>(queryKeys.goals, (current) => {
        if (!current) return current;
        const goals = current.goals.map((item) =>
          item.id === result.goal.id ? result.goal : item,
        );
        return {
          summary: {
            goalsCount: goals.length,
            totalWeeklyFrequency: goals.reduce((sum, item) => sum + item.weeklyFrequency, 0),
          },
          goals,
        };
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.week });
      onOpenChange(false);
      toast.show({ variant: "success", message: "Meta atualizada" });
    },
    onError: (error, variables) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "GOAL_TITLE_TAKEN") {
        setTakenTitle(variables.input.title ?? "");
      } else if (error.code === "GOAL_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.goals });
        onOpenChange(false);
        toast.show({ variant: "error", message: "Essa meta não existe mais." });
      }
    },
  });

  const resetUpdate = updateMutation.reset;

  useEffect(() => {
    if (!goal) {
      resetUpdate();
      setValues(null);
      setTakenTitle(null);
    }
  }, [goal, resetUpdate]);

  const current =
    values ?? (goal ? { title: goal.title, weeklyFrequency: goal.weeklyFrequency } : null);
  const hasChanges =
    goal != null &&
    current != null &&
    (current.title !== goal.title || current.weeklyFrequency !== goal.weeklyFrequency);
  const showClosedInfo =
    goal != null &&
    typeof current?.weeklyFrequency === "number" &&
    current.weeklyFrequency <= goal.completedCount;
  const saveError =
    updateMutation.error != null &&
    !(
      updateMutation.error instanceof ApiError &&
      (updateMutation.error.code === "GOAL_TITLE_TAKEN" ||
        updateMutation.error.code === "GOAL_NOT_FOUND")
    );

  return (
    <Drawer
      open={goal != null}
      onOpenChange={onOpenChange}
      title="Editar meta"
      description="Mude o nome ou quantas vezes por semana. O que você já marcou continua contando."
      initialFocus={false}
    >
      {goal ? (
        <GoalForm
          defaultValues={{ title: goal.title, weeklyFrequency: goal.weeklyFrequency }}
          onValuesChange={setValues}
          onSubmit={(formValues) => {
            if (!isOnline) return;
            setTakenTitle(null);
            const input: UpdateGoalDto = {};
            if (formValues.title !== goal.title) input.title = formValues.title;
            if (formValues.weeklyFrequency !== goal.weeklyFrequency) {
              input.weeklyFrequency = formValues.weeklyFrequency;
            }
            if (input.title === undefined && input.weeklyFrequency === undefined) return;
            updateMutation.mutate({ goalId: goal.id, input });
          }}
          isPending={updateMutation.isPending}
          submitDisabled={!hasChanges}
          titleError={
            takenTitle ? `Você já tem a meta "${takenTitle}". Use outro nome.` : undefined
          }
          submitLabel={saveError ? "Tentar de novo" : "Salvar alterações"}
          alert={
            saveError ? (
              <Alert variant="error">
                Não deu pra salvar a meta. Confira a conexão e tente de novo.
              </Alert>
            ) : showClosedInfo && current ? (
              <Alert variant="info">
                Você já marcou <strong className="font-medium">{goal.completedCount}</strong> vezes
                nesta semana. Com <strong className="font-medium">{current.weeklyFrequency}</strong>
                , a meta fica fechada até domingo.
              </Alert>
            ) : undefined
          }
          onCancel={() => onOpenChange(false)}
        />
      ) : null}
    </Drawer>
  );
}
