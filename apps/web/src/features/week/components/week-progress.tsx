import type { WeekResponse } from "@ritmo/schemas";
import { formatNextWeekStart } from "../../../lib/dates";
import { Alert } from "../../../ui/alert";
import { ProgressBar } from "../../../ui/progress-bar";

type WeekProgressProps = {
  summary: WeekResponse["summary"];
  nextWeekStart: WeekResponse["nextWeekStart"];
};

export function WeekProgress({ summary, nextWeekStart }: WeekProgressProps) {
  const label = `Você completou ${summary.completed} de ${summary.total} vezes nesta semana.`;

  return (
    <>
      <div className="flex flex-col gap-3">
        <ProgressBar value={summary.percentage} label={label} />
        <div className="flex items-center justify-between gap-4 text-caption lg:text-small">
          <p className="text-text-muted">{label}</p>
          <span className="shrink-0 text-text-muted">{summary.percentage}%</span>
        </div>
      </div>

      {summary.isClosed ? (
        <Alert variant="success">
          <strong className="font-medium">Semana fechada</strong> — Você completou as{" "}
          {summary.total} vezes que planejou. A próxima semana começa{" "}
          {formatNextWeekStart(nextWeekStart)}.
        </Alert>
      ) : null}
    </>
  );
}
