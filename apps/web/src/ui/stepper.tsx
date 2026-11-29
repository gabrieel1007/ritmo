import { NumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { useId } from "react";

const buttonClasses = [
  "flex size-12 shrink-0 items-center justify-center rounded-md bg-fill-1 text-text",
  "outline-none transition-colors duration-quick ease-standard",
  "hover:shadow-[inset_0_0_0_999px_var(--color-tint-hover-soft)] active:shadow-[inset_0_0_0_999px_var(--color-tint-pressed)]",
  "focus-visible:ring-2 focus-visible:ring-focus",
  "cursor-pointer data-disabled:cursor-not-allowed data-disabled:text-text-disabled",
].join(" ");

type StepperProps = {
  label: string;
  value: number | null;
  onValueChange: (value: number | null) => void;
  onBlur?: () => void;
  min?: number;
  max?: number;
  error?: string;
  description?: string;
  disabled?: boolean;
};

export function Stepper({
  label,
  value,
  onValueChange,
  onBlur,
  min = 1,
  max = 7,
  error,
  description,
  disabled = false,
}: StepperProps) {
  const inputId = useId();

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-small font-medium text-text">
        {label}
      </label>
      <NumberField.Root
        id={inputId}
        value={value}
        onValueChange={(next) => onValueChange(next)}
        min={min}
        max={max}
        allowOutOfRange
        disabled={disabled}
      >
        <NumberField.Group className="flex items-center gap-2">
          <NumberField.Decrement className={buttonClasses} aria-label="Diminuir">
            <Minus aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </NumberField.Decrement>
          <div
            className={[
              "flex h-12 flex-1 items-center justify-center gap-2 rounded-md border bg-surface",
              error ? "border-danger" : "border-border",
            ].join(" ")}
          >
            <NumberField.Input
              onBlur={onBlur}
              className="w-8 bg-transparent text-center text-title font-semibold text-text outline-none"
            />
            <span className="text-small text-text-muted">x na semana</span>
          </div>
          <NumberField.Increment className={buttonClasses} aria-label="Aumentar">
            <Plus aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
      {error ? (
        <p className="text-caption text-danger">{error}</p>
      ) : description ? (
        <p className="text-caption text-text-muted">{description}</p>
      ) : null}
    </div>
  );
}
