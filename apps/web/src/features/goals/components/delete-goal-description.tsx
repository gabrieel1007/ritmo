type DeleteGoalDescriptionProps = {
  completedCount: number;
};

export function DeleteGoalDescription({ completedCount }: DeleteGoalDescriptionProps) {
  if (completedCount === 0) return "Não dá pra desfazer.";

  return (
    <>
      As <strong className="font-medium">{completedCount}</strong> vezes que você marcou nesta
      semana também saem do histórico. Não dá pra desfazer.
    </>
  );
}
