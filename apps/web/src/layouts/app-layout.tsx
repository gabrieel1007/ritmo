import { Menu } from "@base-ui/react/menu";
import type { UserResponse } from "@ritmo/schemas";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, Plus } from "lucide-react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";
import { CreateGoalProvider, useCreateGoal } from "../components/create-goal-drawer";
import { Logo } from "../components/logo";
import { Alert } from "../components/ui/alert";
import { Avatar } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Skeleton } from "../components/ui/skeleton";
import { signOut } from "../lib/api/auth";
import { ApiError } from "../lib/api/client";
import { meQueryOptions } from "../lib/api/users";
import { weekQueryOptions } from "../lib/api/week";
import { formatWeekRange } from "../lib/dates";
import { getErrorMessage } from "../lib/errors";
import { useOnline } from "../lib/use-online";

type AccountMenuProps = {
  user: UserResponse;
  isSigningOut: boolean;
  onSignOut: () => void;
};

function AccountMenu({ user, isSigningOut, onSignOut }: AccountMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={`Conta de ${user.name}`}
        className="rounded-full outline-none transition-colors duration-quick ease-standard focus-visible:ring-2 focus-visible:ring-focus"
      >
        <Avatar initials={user.initials} name={user.name} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner sideOffset={8} align="end" className="z-50">
          <Menu.Popup className="min-w-36 rounded-md border border-border bg-surface p-1 shadow-strong">
            <Menu.Item
              disabled={isSigningOut}
              onClick={onSignOut}
              className="flex cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-small text-text outline-none data-highlighted:bg-tint-hover-soft data-disabled:cursor-not-allowed data-disabled:text-text-disabled"
            >
              <LogOut aria-hidden="true" className="size-4" strokeWidth={1.5} />
              Sair
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function DesktopRegisterButton({ disabled }: { disabled: boolean }) {
  const { open } = useCreateGoal();

  return (
    <div className="hidden md:block">
      <Button
        icon={<Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />}
        disabled={disabled}
        onClick={open}
      >
        Cadastrar meta
      </Button>
    </div>
  );
}

function MobileRegisterButton({ disabled }: { disabled: boolean }) {
  const { open } = useCreateGoal();

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-divider bg-bg p-5 md:hidden">
      <Button
        fullWidth
        icon={<Plus aria-hidden="true" className="size-4" strokeWidth={1.5} />}
        disabled={disabled}
        onClick={open}
      >
        Cadastrar meta
      </Button>
    </div>
  );
}

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const meQuery = useQuery(meQueryOptions);
  const weekQuery = useQuery(weekQueryOptions);
  const isOnline = useOnline();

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
  const week = weekQuery.data;
  const isGoals = location.pathname === "/metas";
  const isFirstGoal = week?.goals.length === 0;
  const showRegister = !isFirstGoal || isGoals;
  const registerDisabled = !isOnline || (!isGoals && !weekQuery.isSuccess);
  const handleSignOut = () => signOutMutation.mutate();

  return (
    <CreateGoalProvider>
      <div className="min-h-dvh">
        <header
          className={[
            "mx-auto w-full max-w-260 items-center justify-between px-5 pt-10 md:flex md:px-0",
            isGoals ? "hidden" : "flex",
          ].join(" ")}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Logo iconOnly={!isFirstGoal} />
            {isFirstGoal ? null : week ? (
              <span className="truncate text-title text-text">
                {formatWeekRange(week.weekStart, week.weekEnd)}
              </span>
            ) : (
              <Skeleton className="h-7 w-56" />
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {showRegister ? <DesktopRegisterButton disabled={registerDisabled} /> : null}
            {user ? (
              <AccountMenu
                user={user}
                isSigningOut={signOutMutation.isPending}
                onSignOut={handleSignOut}
              />
            ) : null}
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-260 flex-col gap-4 px-5 pb-28 pt-8 md:px-0 md:pb-0">
          {apiError ? <Alert variant="error">{getErrorMessage(apiError.code)}</Alert> : null}
          <Outlet />
        </main>

        {showRegister ? <MobileRegisterButton disabled={registerDisabled} /> : null}
      </div>
    </CreateGoalProvider>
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
