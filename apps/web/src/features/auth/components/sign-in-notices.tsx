import { useLocation } from "react-router";
import { getErrorMessage } from "../../../lib/errors";
import { Alert } from "../../../ui/alert";

type SignInLocationState = { sessionExpired?: boolean; passwordReset?: boolean } | null;

type SignInNoticesProps = {
  hideSessionExpired: boolean;
};

export function SignInNotices({ hideSessionExpired }: SignInNoticesProps) {
  const location = useLocation();
  const state = location.state as SignInLocationState;

  return (
    <>
      {state?.passwordReset === true ? (
        <Alert variant="success">Senha alterada. Entre com a nova senha.</Alert>
      ) : null}

      {state?.sessionExpired === true && !hideSessionExpired ? (
        <Alert variant="info">{getErrorMessage("SESSION_EXPIRED")}</Alert>
      ) : null}
    </>
  );
}
