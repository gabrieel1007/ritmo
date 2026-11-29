import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { lazy } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { AccessLayout } from "./layouts/access-layout";
import { AppLayout } from "./layouts/app-layout";
import { isSessionError } from "./lib/errors";
import { ToastProvider } from "./ui/toast";
import { TooltipProvider } from "./ui/tooltip";

const ConfirmEmailPage = lazy(() =>
  import("./features/auth/pages/confirm-email.page").then((module) => ({
    default: module.ConfirmEmailPage,
  })),
);
const ExpiredLinkPage = lazy(() =>
  import("./features/auth/pages/expired-link.page").then((module) => ({
    default: module.ExpiredLinkPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("./features/auth/pages/forgot-password.page").then((module) => ({
    default: module.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("./features/auth/pages/reset-password.page").then((module) => ({
    default: module.ResetPasswordPage,
  })),
);
const SignInPage = lazy(() =>
  import("./features/auth/pages/sign-in.page").then((module) => ({ default: module.SignInPage })),
);
const SignUpPage = lazy(() =>
  import("./features/auth/pages/sign-up.page").then((module) => ({ default: module.SignUpPage })),
);
const GoalsPage = lazy(() =>
  import("./features/goals/pages/goals.page").then((module) => ({ default: module.GoalsPage })),
);
const WeekPage = lazy(() =>
  import("./features/week/pages/week.page").then((module) => ({ default: module.WeekPage })),
);

const redirectOnSessionError = (error: unknown) => {
  if (!isSessionError(error)) return;
  const state = error.code === "SESSION_EXPIRED" ? { sessionExpired: true } : undefined;
  void router.navigate("/entrar", { replace: true, state }).then(() => queryClient.clear());
};

const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: redirectOnSessionError }),
  mutationCache: new MutationCache({ onError: redirectOnSessionError }),
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

const router = createBrowserRouter([
  {
    element: <AccessLayout />,
    children: [
      { path: "/entrar", element: <SignInPage /> },
      { path: "/criar-conta", element: <SignUpPage /> },
      { path: "/recuperar-senha", element: <ForgotPasswordPage /> },
      { path: "/confirmar-email", element: <ConfirmEmailPage /> },
      { path: "/nova-senha", element: <ResetPasswordPage /> },
      { path: "/link-expirado", element: <ExpiredLinkPage /> },
    ],
  },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <WeekPage /> },
      { path: "/metas", element: <GoalsPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <TooltipProvider>
          <RouterProvider router={router} />
        </TooltipProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
