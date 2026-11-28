import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { ToastProvider } from "./components/ui/toast";
import { TooltipProvider } from "./components/ui/tooltip";
import { AccessLayout } from "./layouts/access-layout";
import { AppLayout } from "./layouts/app-layout";
import { ConfirmEmailPage } from "./pages/confirm-email/confirm-email.page";
import { ExpiredLinkPage } from "./pages/expired-link/expired-link.page";
import { ForgotPasswordPage } from "./pages/forgot-password/forgot-password.page";
import { GoalsPage } from "./pages/goals/goals.page";
import { ResetPasswordPage } from "./pages/reset-password/reset-password.page";
import { SignInPage } from "./pages/sign-in/sign-in.page";
import { SignUpPage } from "./pages/sign-up/sign-up.page";
import { WeekPage } from "./pages/week/week.page";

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
