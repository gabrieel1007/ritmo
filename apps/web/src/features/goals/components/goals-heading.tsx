import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { IconButton } from "../../../ui/icon-button";
import { TextLink } from "../../../ui/text-link";

export function GoalsHeading() {
  const navigate = useNavigate();

  return (
    <>
      <div className="hidden lg:block">
        <TextLink to="/" variant="back">
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.5} />
          Voltar pra semana
        </TextLink>
      </div>

      <div className="flex items-center gap-3 lg:block">
        <span className="lg:hidden">
          <IconButton icon={ArrowLeft} label="Voltar pra semana" onClick={() => navigate("/")} />
        </span>
        <h1 className="text-display text-text">Suas metas</h1>
      </div>
    </>
  );
}
