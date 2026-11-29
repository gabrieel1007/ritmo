import { type Control, Controller } from "react-hook-form";
import type { GoalFormInput, GoalFormOutput } from "../lib/use-goal-form";
import { Stepper } from "../ui/stepper";

type GoalFrequencyFieldProps = {
  control: Control<GoalFormInput, unknown, GoalFormOutput>;
  disabled: boolean;
};

const helpText = (frequency: number | null) => {
  if (frequency === 1) return "Uma vez já conta.";
  if (frequency === 7) return "Todos os dias da semana.";
  return "De 1 a 7 vezes por semana.";
};

export function GoalFrequencyField({ control, disabled }: GoalFrequencyFieldProps) {
  return (
    <Controller
      control={control}
      name="weeklyFrequency"
      render={({ field, fieldState }) => (
        <Stepper
          label="Quantas vezes por semana?"
          value={field.value}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          disabled={disabled}
          error={fieldState.error?.message}
          description={helpText(field.value)}
        />
      )}
    />
  );
}
