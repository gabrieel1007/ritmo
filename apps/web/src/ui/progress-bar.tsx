import { Progress } from "@base-ui/react/progress";

type ProgressBarProps = {
  value: number;
  label: string;
};

export function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <Progress.Root value={value} aria-label={label}>
      <Progress.Track className="h-1.5 w-full overflow-hidden rounded-full bg-fill-1">
        <Progress.Indicator className="h-full rounded-full bg-primary transition-[width] duration-medium ease-standard" />
      </Progress.Track>
    </Progress.Root>
  );
}
