import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { AccessLayout } from "./layouts/access-layout";
import { SignInPage } from "./pages/sign-in/sign-in.page";
import { SignUpPage } from "./pages/sign-up/sign-up.page";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

const router = createBrowserRouter([
  {
    element: <AccessLayout />,
    children: [
      { path: "/entrar", element: <SignInPage /> },
      { path: "/criar-conta", element: <SignUpPage /> },
    ],
  },
  { path: "*", element: <Navigate to="/entrar" replace /> },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
