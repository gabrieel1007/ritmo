import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { TooltipProvider } from "./components/ui/tooltip";
import { AccessLayout } from "./layouts/access-layout";
import { AppLayout } from "./layouts/app-layout";
import { ForgotPasswordPage } from "./pages/forgot-password/forgot-password.page";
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
    ],
  },
  {
    element: <AppLayout />,
    children: [{ path: "/", element: <WeekPage /> }],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
