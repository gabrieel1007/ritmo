import { Toggle } from "@base-ui/react/toggle";
import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { TextField } from "./text-field";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "trailing">;

export function PasswordField({ disabled, ...props }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <TextField
      {...props}
      disabled={disabled}
      type={isVisible ? "text" : "password"}
      trailing={
        <Toggle
          pressed={isVisible}
          onPressedChange={setIsVisible}
          disabled={disabled}
          aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"}
          title={isVisible ? "Ocultar senha" : "Mostrar senha"}
          className="flex size-10 cursor-pointer items-center justify-center rounded-md text-text-muted outline-none transition-colors duration-quick ease-standard hover:bg-tint-hover-soft focus-visible:ring-2 focus-visible:ring-focus data-disabled:cursor-not-allowed data-disabled:text-text-disabled"
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
        </Toggle>
      }
    />
  );
}
