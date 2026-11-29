import { getErrorMessage } from "../../../lib/errors";
import { TextLink } from "../../../ui/text-link";

export function EmailTakenMessage() {
  return (
    <>
      {getErrorMessage("EMAIL_TAKEN")}{" "}
      <TextLink to="/entrar" variant="inherit">
        Quer entrar?
      </TextLink>
    </>
  );
}
