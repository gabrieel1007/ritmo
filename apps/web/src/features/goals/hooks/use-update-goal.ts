import type { GoalProgressResponse, GoalsListResponse, UpdateGoalDto } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ApiError } from "../../../api/client";
import { updateGoal } from "../../../api/goals";
import { queryKeys } from "../../../api/query-keys";
import type { GoalFormOutput } from "../../../lib/use-goal-form";
import { useOnline } from "../../../lib/use-online";
import { useToast } from "../../../ui/toast";
import { toGoalsList } from "../lib/to-goals-list";

const codesHandledWithoutAlert = new Set(["GOAL_TITLE_TAKEN", "GOAL_NOT_FOUND"]);

const changedFields = (goal: GoalProgressResponse, values: GoalFormOutput): UpdateGoalDto => {
  const input: UpdateGoalDto = {};
  if (values.title !== goal.title) input.title = values.title;
  if (values.weeklyFrequency !== goal.weeklyFrequency) {
    input.weeklyFrequency = values.weeklyFrequency;
  }
  return input;
};

export const useUpdateGoal = (goal: GoalProgressResponse | null, close: () => void) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();
  const [values, setValues] = useState<GoalFormOutput | null>(null);
  const [takenTitle, setTakenTitle] = useState<string | null>(null);

  const updateMutation = useMutation({
    mutationFn: ({ goalId, input }: { goalId: string; input: UpdateGoalDto }) =>
      updateGoal(goalId, input),
    onSuccess: (result) => {
      queryClient.setQueryData<GoalsListResponse>(queryKeys.goals, (current) =>
        current
          ? toGoalsList(
              current.goals.map((item) => (item.id === result.goal.id ? result.goal : item)),
            )
          : current,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.week });
      close();
      toast.show({ variant: "success", message: "Meta atualizada" });
    },
    onError: (error, variables) => {
      if (!(error instanceof ApiError)) return;
      if (error.code === "GOAL_TITLE_TAKEN") {
        setTakenTitle(variables.input.title ?? "");
      } else if (error.code === "GOAL_NOT_FOUND") {
        queryClient.invalidateQueries({ queryKey: queryKeys.goals });
        close();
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

  const submit = (formValues: GoalFormOutput) => {
    if (!isOnline || !goal) return;
    setTakenTitle(null);
    const input = changedFields(goal, formValues);
    if (input.title === undefined && input.weeklyFrequency === undefined) return;
    updateMutation.mutate({ goalId: goal.id, input });
  };

  return {
    submit,
    setValues,
    isPending: updateMutation.isPending,
    takenTitle,
    current,
    hasChanges:
      goal != null &&
      current != null &&
      (current.title !== goal.title || current.weeklyFrequency !== goal.weeklyFrequency),
    showClosedInfo:
      goal != null &&
      typeof current?.weeklyFrequency === "number" &&
      current.weeklyFrequency <= goal.completedCount,
    saveError:
      updateMutation.error != null &&
      !(
        updateMutation.error instanceof ApiError &&
        codesHandledWithoutAlert.has(updateMutation.error.code)
      ),
  };
};
