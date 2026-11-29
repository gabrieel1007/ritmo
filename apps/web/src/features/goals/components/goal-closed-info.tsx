import { Alert } from "../../../ui/alert";

type GoalClosedInfoProps = {
  completedCount: number;
  weeklyFrequency: number;
};

export function GoalClosedInfo({ completedCount, weeklyFrequency }: GoalClosedInfoProps) {
  return (
    <Alert variant="info">
      Você já marcou <strong className="font-medium">{completedCount}</strong>{" "}
      {completedCount === 1 ? "vez" : "vezes"} nesta semana. Com{" "}
      <strong className="font-medium">{weeklyFrequency}</strong>, a meta fica fechada até domingo.
    </Alert>
  );
}
