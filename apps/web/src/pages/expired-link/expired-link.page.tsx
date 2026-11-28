import { CircleAlert } from "lucide-react";
import { useNavigate } from "react-router";
import { StatusIcon } from "../../components/status-icon";
import { Button } from "../../components/ui/button";
import { TextLink } from "../../components/ui/text-link";

export function ExpiredLinkPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <StatusIcon icon={CircleAlert} variant="danger" />

      <header className="flex flex-col gap-2">
        <h1 className="text-display text-text">Esse link expirou</h1>
        <p className="text-body text-text-muted">
          Links de troca de senha valem por 1 hora. Peça um novo e use o mais recente que chegar.
        </p>
      </header>

      <Button fullWidth onClick={() => navigate("/recuperar-senha")}>
        Pedir novo link
      </Button>

      <p className="text-center text-small text-text-muted">
        Ou <TextLink to="/entrar">voltar para entrar</TextLink>
      </p>
    </div>
  );
}
