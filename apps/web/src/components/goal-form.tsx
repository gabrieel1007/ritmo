import { zodResolver } from "@hookform/resolvers/zod";
import { createGoalSchema } from "@ritmo/schemas";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import type { z } from "zod";
import { useClearErrorOnChange } from "../lib/use-clear-error-on-change";
import { useOnline } from "../lib/use-online";
import { Button } from "../ui/button";
import { Stepper } from "../ui/stepper";
import { TextField } from "../ui/text-field";

type GoalFormInput = z.input<typeof createGoalSchema>;
type GoalFormOutput = z.output<typeof createGoalSchema>;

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

const helpText = (frequency: number | null) => {
  if (frequency === 1) return "Uma vez já conta.";
  if (frequency === 7) return "Todos os dias da semana.";
  return "De 1 a 7 vezes por semana.";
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
  const form = useForm<GoalFormInput, unknown, GoalFormOutput>({
    resolver: zodResolver(createGoalSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { title: "", weeklyFrequency: 3, ...defaultValues },
  });
  useClearErrorOnChange(form);
  const isOnline = useOnline();

  const onValuesChangeRef = useRef(onValuesChange);
  useEffect(() => {
    onValuesChangeRef.current = onValuesChange;
  });

  useEffect(() => {
    const subscription = form.watch((values) => {
      onValuesChangeRef.current?.(values as GoalFormOutput);
    });
    return () => subscription.unsubscribe();
  }, [form]);

  useEffect(() => {
    if (titleError) form.setError("title", { message: titleError });
  }, [titleError, form]);

  const title = form.watch("title");
  const canSubmit = title.trim().length > 0;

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
          autoFocus
          disabled={isPending}
          error={form.formState.errors.title?.message}
          {...form.register("title")}
        />

        <Controller
          control={form.control}
          name="weeklyFrequency"
          render={({ field, fieldState }) => (
            <Stepper
              label="Quantas vezes por semana?"
              value={field.value}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              disabled={isPending}
              error={fieldState.error?.message}
              description={helpText(field.value)}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-4 p-5 md:p-8">
        {alert}
        <div className="flex gap-3">
          {onCancel ? (
            <Button
              type="button"
              variant="secondary"
              fullWidth
              disabled={isPending}
              onClick={onCancel}
            >
              Cancelar
            </Button>
          ) : null}
          <Button
            type="submit"
            fullWidth
            disabled={!canSubmit || submitDisabled || !isOnline}
            isLoading={isPending}
            loadingText="Salvando…"
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
