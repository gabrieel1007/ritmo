import { MAX_GOAL_TITLE_LENGTH } from "@ritmo/schemas";
import type { ReactNode } from "react";
import { type GoalFormInput, type GoalFormOutput, useGoalForm } from "../lib/use-goal-form";
import { useOnline } from "../lib/use-online";
import { TextField } from "../ui/text-field";
import { GoalFormActions } from "./goal-form-actions";
import { GoalFrequencyField } from "./goal-frequency-field";

type GoalFormProps = {
  defaultValues?: Partial<GoalFormInput>;
  onSubmit: (values: GoalFormOutput) => void;
  onValuesChange?: (values: GoalFormOutput) => void;
  isPending?: boolean;
  submitDisabled?: boolean;
  alert?: ReactNode;
  titleError?: string;
  submitLabel?: string;
  onCancel?: () => void;
};

export function GoalForm({
  defaultValues,
  onSubmit,
  onValuesChange,
  isPending = false,
  submitDisabled = false,
  alert,
  titleError,
  submitLabel = "Salvar",
  onCancel,
}: GoalFormProps) {
  const { form, canSubmit } = useGoalForm({ defaultValues, titleError, onValuesChange });
  const isOnline = useOnline();

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 pt-6 md:px-8">
        <TextField
          label="Qual a atividade?"
          placeholder="Meditar, nadar, ler…"
          maxLength={MAX_GOAL_TITLE_LENGTH}
          autoFocus
          disabled={isPending}
          error={form.formState.errors.title?.message}
          {...form.register("title")}
        />
        <GoalFrequencyField control={form.control} disabled={isPending} />
      </div>

      <GoalFormActions
        alert={alert}
        isPending={isPending}
        submitDisabled={!canSubmit || submitDisabled || !isOnline}
        submitLabel={submitLabel}
        onCancel={onCancel}
      />
    </form>
  );
}
