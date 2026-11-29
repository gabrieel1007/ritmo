import { Alert } from "../../../ui/alert";
import { Button } from "../../../ui/button";

type GoalsLoadErrorProps = {
  disabled: boolean;
  onRetry: () => void;
};

export function GoalsLoadError({ disabled, onRetry }: GoalsLoadErrorProps) {
  return (
    <div className="flex flex-col items-start gap-4">
      <Alert variant="error">Não deu pra carregar suas metas.</Alert>
      <Button variant="secondary" disabled={disabled} onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}
