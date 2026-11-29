import type { ApiError } from "../api/client";
import { getErrorMessage } from "../lib/errors";
import { Alert } from "../ui/alert";

type ApiErrorAlertProps = {
  error: ApiError | null;
  variant?: "error" | "info";
};

export function ApiErrorAlert({ error, variant = "error" }: ApiErrorAlertProps) {
  if (!error) return null;

  return <Alert variant={variant}>{getErrorMessage(error.code)}</Alert>;
}
