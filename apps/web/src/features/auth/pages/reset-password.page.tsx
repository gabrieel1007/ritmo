import { Navigate, useSearchParams } from "react-router";
import { Logo } from "../../../components/logo";
import { ResetPasswordContent } from "../components/reset-password-content";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";

  if (token === "") return <Navigate to="/link-expirado" replace />;

  return (
    <>
      <Logo />
      <div className="mt-6">
        <ResetPasswordContent token={token} />
      </div>
    </>
  );
}
