import type { CreateGoalDto, WeekResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ApiError } from "../api/client";
import { createGoal, deleteGoal } from "../api/goals";
import { queryKeys } from "../api/query-keys";
import { useToast } from "../ui/toast";
import { useOnline } from "./use-online";
import { summarizeGoals } from "./week-cache";

export const useCreateGoalForm = (open: boolean, close: () => void) => {
  const queryClient = useQueryClient();
  const toast = useToast();
  const isOnline = useOnline();
  const [takenTitle, setTakenTitle] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: deleteGoal,
    onSuccess: (_data, goalId) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) => {
        if (!current) return current;
        const goals = current.goals.filter((goal) => goal.id !== goalId);
        return { ...current, goals, summary: summarizeGoals(goals) };
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals });
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.week });
      queryClient.invalidateQueries({ queryKey: queryKeys.goals });
    },
  });

  const createMutation = useMutation({
    mutationFn: createGoal,
    onSuccess: (result) => {
      queryClient.setQueryData<WeekResponse>(queryKeys.week, (current) =>
        current
          ? { ...current, goals: [...current.goals, result.goal], summary: result.summary }
          : current,
      );
      queryClient.invalidateQueries({ queryKey: queryKeys.goals });
      close();
      toast.show({
        variant: "success",
        message: `Meta cadastrada: ${result.goal.weeklyFrequency}x por semana`,
        action: { label: "Desfazer", onClick: () => deleteMutation.mutate(result.goal.id) },
      });
    },
    onError: (error, variables) => {
      if (error instanceof ApiError && error.code === "GOAL_TITLE_TAKEN") {
        setTakenTitle(variables.title);
      }
    },
  });

  const resetCreate = createMutation.reset;

  useEffect(() => {
    if (!open) {
      resetCreate();
      setTakenTitle(null);
    }
  }, [open, resetCreate]);

  const submit = (values: CreateGoalDto) => {
    if (!isOnline) return;
    setTakenTitle(null);
    createMutation.mutate(values);
  };

  return {
    submit,
    isPending: createMutation.isPending,
    takenTitle,
    saveError:
      createMutation.error != null &&
      !(
        createMutation.error instanceof ApiError && createMutation.error.code === "GOAL_TITLE_TAKEN"
      ),
  };
};
