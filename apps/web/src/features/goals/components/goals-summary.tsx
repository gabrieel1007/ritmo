import type { GoalsListResponse } from "@ritmo/schemas";

type GoalsSummaryProps = {
  summary: GoalsListResponse["summary"] | undefined;
  isLoading: boolean;
};

const summaryText = (count: number, total: number) =>
  `${count} ${count === 1 ? "meta" : "metas"}, ${total} ${
    total === 1 ? "vez" : "vezes"
  } por semana no total.`;

export function GoalsSummary({ summary, isLoading }: GoalsSummaryProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-body text-text-muted">
        {isLoading
          ? "Carregando suas metas…"
          : summary
            ? summaryText(summary.goalsCount, summary.totalWeeklyFrequency)
            : ""}
      </p>
      <p className="hidden text-small text-text-muted lg:block">
        O lápis muda o nome ou quantas vezes por semana. A lixeira apaga a meta e o que você marcou
        nela nesta semana.
      </p>
    </div>
  );
}
