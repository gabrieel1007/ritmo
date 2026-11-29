import { CircleAlert } from "lucide-react";
import { StatusIcon } from "../../../components/status-icon";
import { Button } from "../../../ui/button";

type WeekLoadErrorProps = {
  disabled: boolean;
  onRetry: () => void;
};

export function WeekLoadError({ disabled, onRetry }: WeekLoadErrorProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <StatusIcon icon={CircleAlert} variant="danger" />
      <div className="flex flex-col gap-2">
        <h2 className="text-title text-text">Não deu pra carregar sua semana</h2>
        <p className="max-w-md text-body text-text-muted">
          Pode ser a conexão ou um problema nosso. Suas metas estão salvas.
        </p>
      </div>
      <Button variant="secondary" disabled={disabled} onClick={onRetry}>
        Tentar de novo
      </Button>
    </div>
  );
}
