import type { WeekResponse } from "@ritmo/schemas";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { ApiError } from "../lib/api/client";
import { createGoal, deleteGoal } from "../lib/api/goals";
import { queryKeys } from "../lib/api/query-keys";
import { useOnline } from "../lib/use-online";
import { summarizeGoals } from "../lib/week-cache";
import { GoalForm } from "./goal-form";
import { Alert } from "./ui/alert";
import { Drawer } from "./ui/drawer";
import { useToast } from "./ui/toast";

type CreateGoalContextValue = {
  open: () => void;
};

const CreateGoalContext = createContext<CreateGoalContextValue | null>(null);

export const useCreateGoal = () => {
  const context = useContext(CreateGoalContext);
  if (!context) throw new Error("useCreateGoal must be used inside CreateGoalProvider");
  return context;
};

type CreateGoalDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function CreateGoalDrawer({ open, onOpenChange }: CreateGoalDrawerProps) {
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
      onOpenChange(false);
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

  const saveError =
    createMutation.error &&
    !(createMutation.error instanceof ApiError && createMutation.error.code === "GOAL_TITLE_TAKEN");

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title="Cadastrar meta"
      description="Uma atividade que te faz bem e quantas vezes por semana você quer fazer."
      initialFocus={false}
    >
      <GoalForm
        onSubmit={(values) => {
          if (!isOnline) return;
          setTakenTitle(null);
          createMutation.mutate(values);
        }}
        isPending={createMutation.isPending}
        titleError={takenTitle ? `Você já tem a meta "${takenTitle}". Use outro nome.` : undefined}
        submitLabel={saveError ? "Tentar de novo" : "Salvar"}
        alert={
          saveError ? (
            <Alert variant="error">
              Não deu pra salvar a meta. Confira a conexão e tente de novo.
            </Alert>
          ) : undefined
        }
        onCancel={() => onOpenChange(false)}
      />
    </Drawer>
  );
}

export function CreateGoalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const value = useMemo(() => ({ open: () => setIsOpen(true) }), []);

  return (
    <CreateGoalContext.Provider value={value}>
      {children}
      <CreateGoalDrawer open={isOpen} onOpenChange={setIsOpen} />
    </CreateGoalContext.Provider>
  );
}
