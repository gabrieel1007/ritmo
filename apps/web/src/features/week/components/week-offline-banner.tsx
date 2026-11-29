import { OfflineBanner } from "../../../components/offline-banner";
import { formatTime } from "../../../lib/dates";

type WeekOfflineBannerProps = {
  savedAt: number | null;
};

export function WeekOfflineBanner({ savedAt }: WeekOfflineBannerProps) {
  return (
    <OfflineBanner>
      {savedAt ? (
        <>
          Você está sem conexão. Mostrando o que foi salvo às{" "}
          <strong className="font-medium">{formatTime(new Date(savedAt))}</strong>. Dá pra marcar
          metas de novo quando a conexão voltar.
        </>
      ) : (
        <>Você está sem conexão. Dá pra marcar metas de novo quando a conexão voltar.</>
      )}
    </OfflineBanner>
  );
}
