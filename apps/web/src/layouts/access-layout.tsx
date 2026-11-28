import { Outlet } from "react-router";
import { Logo } from "../components/logo";

export function AccessLayout() {
  return (
    <div className="flex min-h-dvh justify-center px-5 py-16 md:items-center md:px-0">
      <main className="w-full md:w-100">
        <Logo />
        <Outlet />
      </main>
    </div>
  );
}
