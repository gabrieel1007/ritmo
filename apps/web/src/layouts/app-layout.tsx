import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Navigate, Outlet, useNavigate } from "react-router";
import { Logo } from "../components/logo";
import { Alert } from "../components/ui/alert";
import { Avatar } from "../components/ui/avatar";
import { IconButton } from "../components/ui/icon-button";
import { signOut } from "../lib/api/auth";
import { ApiError } from "../lib/api/client";
import { meQueryOptions } from "../lib/api/users";
import { getErrorMessage } from "../lib/errors";

export function AppLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const meQuery = useQuery(meQueryOptions);

  const signOutMutation = useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      navigate("/entrar", { replace: true });
    },
  });

  if (meQuery.isPending) return <HeaderPlaceholder />;

  const apiError = meQuery.error instanceof ApiError ? meQuery.error : null;
  if (apiError?.status === 401) {
    return (
      <Navigate
        to="/entrar"
        replace
        state={apiError.code === "SESSION_EXPIRED" ? { sessionExpired: true } : undefined}
      />
    );
  }

  const user = meQuery.data?.user;

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex w-full max-w-260 items-center justify-between px-5 pt-10 md:px-0">
        <Logo />
        <div className="flex items-center gap-2">
          {user ? <Avatar initials={user.initials} name={user.name} /> : null}
          <IconButton
            icon={LogOut}
            label="Sair"
            disabled={signOutMutation.isPending}
            onClick={() => signOutMutation.mutate()}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-260 flex-col gap-4 px-5 pt-8 md:px-0">
        {apiError ? <Alert variant="error">{getErrorMessage(apiError.code)}</Alert> : null}
        <Outlet />
      </main>
    </div>
  );
}

function HeaderPlaceholder() {
  return (
    <div className="min-h-dvh">
      <div className="mx-auto w-full max-w-260 px-5 pt-10 md:px-0">
        <div className="h-11" />
      </div>
    </div>
  );
}
