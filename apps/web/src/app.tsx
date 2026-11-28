import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { ConfirmEmailPage } from "./features/auth/pages/confirm-email.page";
import { ExpiredLinkPage } from "./features/auth/pages/expired-link.page";
import { ForgotPasswordPage } from "./features/auth/pages/forgot-password.page";
import { ResetPasswordPage } from "./features/auth/pages/reset-password.page";
import { SignInPage } from "./features/auth/pages/sign-in.page";
import { SignUpPage } from "./features/auth/pages/sign-up.page";
import { GoalsPage } from "./features/goals/pages/goals.page";
import { WeekPage } from "./features/week/pages/week.page";
import { AccessLayout } from "./layouts/access-layout";
import { AppLayout } from "./layouts/app-layout";
import { ToastProvider } from "./ui/toast";
import { TooltipProvider } from "./ui/tooltip";

const queryClient = new QueryClient({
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
