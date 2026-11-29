import { Suspense } from "react";
import { Navigate, Outlet } from "react-router";
import { AccountMenu } from "../components/account-menu";
import { AppHeader } from "../components/app-header";
import { CreateGoalProvider } from "../components/create-goal-context";
import { DesktopRegisterButton } from "../components/desktop-register-button";
import { HeaderPlaceholder } from "../components/header-placeholder";
import { MobileRegisterButton } from "../components/mobile-register-button";
import { WeekRange } from "../components/week-range";
import { getErrorMessage } from "../lib/errors";
import { useRegisterGoalState } from "../lib/use-register-goal-state";
import { useSessionGuard } from "../lib/use-session-guard";
import { useSignOut } from "../lib/use-sign-out";
import { Alert } from "../ui/alert";

export function AppLayout() {
  const session = useSessionGuard();
  const { signOut, isSigningOut } = useSignOut();
  const { week, isGoals, isFirstGoal, showRegister, registerDisabled } = useRegisterGoalState();

  if (session.isPending) return <HeaderPlaceholder />;

  if (session.isUnauthorized) {
    return (
      <Navigate
        to="/entrar"
        replace
        state={session.isSessionExpired ? { sessionExpired: true } : undefined}
      />
    );
  }

  return (
    <CreateGoalProvider>
      <div className="min-h-dvh lg:flex lg:h-dvh lg:flex-col">
        <AppHeader
          hiddenOnMobile={isGoals}
          iconOnlyLogo={!isFirstGoal}
          title={isFirstGoal ? null : <WeekRange week={week} />}
          actions={
            <>
              {showRegister ? <DesktopRegisterButton disabled={registerDisabled} /> : null}
              {session.user ? (
                <AccountMenu user={session.user} isSigningOut={isSigningOut} onSignOut={signOut} />
              ) : null}
            </>
          }
        />

        <main className="mx-auto flex w-full max-w-270 flex-col gap-4 px-5 pb-28 pt-8 lg:min-h-0 lg:flex-1 lg:pb-10">
          {session.error ? (
            <Alert variant="error">{getErrorMessage(session.error.code)}</Alert>
          ) : null}
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </main>

        {showRegister ? <MobileRegisterButton disabled={registerDisabled} /> : null}
      </div>
    </CreateGoalProvider>
  );
}
