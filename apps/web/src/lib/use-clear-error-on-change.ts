import { useEffect } from "react";
import type { FieldValues, UseFormReturn } from "react-hook-form";

export const useClearErrorOnChange = <TValues extends FieldValues, TContext, TOutput>(
  form: UseFormReturn<TValues, TContext, TOutput>,
) => {
  useEffect(() => {
    const subscription = form.watch((_values, { name }) => {
      if (name) form.clearErrors(name);
    });
    return () => subscription.unsubscribe();
  }, [form]);
};
