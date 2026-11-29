import type { GoalProgressResponse } from "@ritmo/schemas";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { goalsQueryOptions } from "../../../api/goals";
import { OfflineBanner } from "../../../components/offline-banner";
import { useOnline } from "../../../lib/use-online";
import { Alert } from "../../../ui/alert";
import { Button } from "../../../ui/button";
import { IconButton } from "../../../ui/icon-button";
import { TextLink } from "../../../ui/text-link";
import { DeleteGoalDialog } from "../components/delete-goal-dialog";
import { EditGoalDrawer } from "../components/edit-goal-drawer";
import { GoalRow } from "../components/goal-row";
import { GoalListSkeleton } from "../components/skeleton/goal-list-skeleton";

const summaryText = (count: number, total: number) =>
  `${count} ${count === 1 ? "meta" : "metas"}, ${total} ${
    total === 1 ? "vez" : "vezes"
  } por semana no total.`;

export function GoalsPage() {
  const navigate = useNavigate();
  const goalsQuery = useQuery(goalsQueryOptions);
  const isOnline = useOnline();
  const [editingGoal, setEditingGoal] = useState<GoalProgressResponse | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<GoalProgressResponse | null>(null);

  const goals = goalsQuery.data?.goals ?? [];
  const summary = goalsQuery.data?.summary;
  const isLoading = goalsQuery.isPending && isOnline;
  const showError = !isLoading && goalsQuery.data === undefined;

  return (
    <>
      {!isOnline ? (
        <OfflineBanner>
          Você está sem conexão. Dá pra editar e excluir metas de novo quando a conexão voltar.
        </OfflineBanner>
      ) : null}
      <div className="flex flex-col gap-8 lg:min-h-0 lg:flex-1 lg:flex-row lg:gap-16">
        <div className="flex flex-col gap-4 lg:w-100 lg:shrink-0">
          <div className="hidden lg:block">
            <TextLink to="/" variant="back">
              <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Voltar pra semana
            </TextLink>
          </div>

          <div className="flex items-center gap-3 lg:block">
            <span className="lg:hidden">
              <IconButton
                icon={ArrowLeft}
                label="Voltar pra semana"
                onClick={() => navigate("/")}
              />
            </span>
            <h1 className="text-display text-text">Suas metas</h1>
          </div>

          <div className="flex flex-col gap-4">
            <p className="text-body text-text-muted">
              {isLoading
                ? "Carregando suas metas…"
                : summary
                  ? summaryText(summary.goalsCount, summary.totalWeeklyFrequency)
                  : ""}
            </p>
            <p className="hidden text-small text-text-muted lg:block">
              O lápis muda o nome ou quantas vezes por semana. A lixeira apaga a meta e o que você
              marcou nela nesta semana.
            </p>
          </div>
        </div>

        <div className="hidden w-px shrink-0 bg-divider lg:block" />

        <div className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-y-auto lg:*:shrink-0">
          {isLoading ? (
            <GoalListSkeleton />
          ) : showError ? (
            <div className="flex flex-col items-start gap-4">
              <Alert variant="error">Não deu pra carregar suas metas.</Alert>
              <Button variant="secondary" disabled={!isOnline} onClick={() => goalsQuery.refetch()}>
                Tentar de novo
              </Button>
            </div>
          ) : goals.length === 0 ? (
            <p className="text-body text-text-muted">Você ainda não tem metas.</p>
          ) : (
            <ul className="divide-y divide-divider border-b border-divider">
              {goals.map((goal) => (
                <GoalRow
                  key={goal.id}
                  goal={goal}
                  disabled={!isOnline}
                  onEdit={setEditingGoal}
                  onDelete={setDeletingGoal}
                />
              ))}
            </ul>
          )}
        </div>

        <EditGoalDrawer
          goal={editingGoal}
          onOpenChange={(next) => {
            if (!next) setEditingGoal(null);
          }}
        />

        <DeleteGoalDialog
          goal={deletingGoal}
          onOpenChange={(next) => {
            if (!next) setDeletingGoal(null);
          }}
        />
      </div>
    </>
  );
}
