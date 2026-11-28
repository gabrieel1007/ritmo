import { Outlet } from "react-router";

export function AccessLayout() {
  return (
    <div className="flex min-h-dvh justify-center px-5 py-16 md:items-center md:px-0">
      <main className="w-full md:w-100">
        <Outlet />
      </main>
    </div>
  );
}
