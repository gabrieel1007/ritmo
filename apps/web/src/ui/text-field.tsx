import { Field } from "@base-ui/react/field";
import { Input } from "@base-ui/react/input";
import type { ComponentProps, ReactNode } from "react";

type TextFieldProps = Omit<ComponentProps<typeof Input>, "className"> & {
  label: string;
  error?: ReactNode;
  invalid?: boolean;
  description?: string;
  trailing?: ReactNode;
};

export const fieldControlClasses = [
  "h-12 w-full min-w-0 rounded-md border border-border bg-surface px-4 text-body text-text",
  "truncate placeholder:text-text-placeholder outline-none transition-colors duration-quick ease-standard",
  "hover:border-border-hover focus:border-primary focus-visible:ring-2 focus-visible:ring-focus",
  "data-invalid:border-danger data-invalid:hover:border-danger data-invalid:focus:border-danger data-invalid:focus-visible:ring-danger",
  "data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
].join(" ");

export function TextField({
  label,
  error,
  invalid = false,
  description,
  trailing,
  name,
  disabled,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field.Root
      name={name}
      invalid={invalid || Boolean(error)}
      disabled={disabled}
      className="flex flex-col gap-2"
    >
      <Field.Label className="text-small font-medium text-text">{label}</Field.Label>
      <div className="relative">
        <Field.Control
          render={<Input {...inputProps} />}
          className={`${fieldControlClasses} ${trailing ? "pr-12" : ""}`}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>
        ) : null}
      </div>
      {error ? (
        <Field.Error match className="text-caption text-danger">
          {error}
        </Field.Error>
      ) : description ? (
        <Field.Description className="text-caption text-text-muted">
          {description}
        </Field.Description>
      ) : null}
    </Field.Root>
  );
}
