import { useQuery } from "@tanstack/react-query";
import { meQueryOptions } from "../../lib/api/users";

export function WeekPage() {
  const { data } = useQuery(meQueryOptions);
  const firstName = data?.user.name.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-title text-text">Olá, {firstName}!</h1>
      <p className="text-body text-text-muted">Sua semana aparece aqui em breve.</p>
    </div>
  );
}
