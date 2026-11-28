import { useQueryClient } from "@tanstack/react-query";
import { Navigate, Outlet } from "react-router";
import { queryKeys } from "../lib/api/query-keys";

export function AccessLayout() {
  const queryClient = useQueryClient();

  const hasSession = queryClient.getQueryState(queryKeys.me)?.status === "success";

  if (hasSession) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-dvh justify-center px-5 py-16 md:items-center md:px-0">
      <main className="w-full md:w-100">
        <Outlet />
      </main>
    </div>
  );
}
