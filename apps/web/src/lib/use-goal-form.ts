import { zodResolver } from "@hookform/resolvers/zod";
import { createGoalSchema } from "@ritmo/schemas";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { useClearErrorOnChange } from "./use-clear-error-on-change";

export type GoalFormInput = z.input<typeof createGoalSchema>;
export type GoalFormOutput = z.output<typeof createGoalSchema>;

type UseGoalFormOptions = {
  defaultValues?: Partial<GoalFormInput>;
  titleError?: string;
  onValuesChange?: (values: GoalFormOutput) => void;
};

export const useGoalForm = ({ defaultValues, titleError, onValuesChange }: UseGoalFormOptions) => {
  const form = useForm<GoalFormInput, unknown, GoalFormOutput>({
    resolver: zodResolver(createGoalSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: { title: "", weeklyFrequency: 3, ...defaultValues },
  });
  useClearErrorOnChange(form);

  const onValuesChangeRef = useRef(onValuesChange);
  useEffect(() => {
    onValuesChangeRef.current = onValuesChange;
  });

  useEffect(() => {
    const subscription = form.watch((values, { name }) => {
      onValuesChangeRef.current?.(values as GoalFormOutput);
      if (name === "title" && !values.title?.trim()) void form.trigger("title");
    });
    return () => subscription.unsubscribe();
  }, [form]);

  useEffect(() => {
    if (titleError) form.setError("title", { message: titleError });
  }, [titleError, form]);

  const title = form.watch("title");

  return { form, canSubmit: title.trim().length > 0 };
};
