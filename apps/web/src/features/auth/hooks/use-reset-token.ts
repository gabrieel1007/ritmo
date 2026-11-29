import { useQuery } from "@tanstack/react-query";
import { ApiError } from "../../../api/client";
import { queryKeys } from "../../../api/query-keys";
import { validateResetToken } from "../api/auth";

export const useResetToken = (token: string) => {
  const validateQuery = useQuery({
    queryKey: queryKeys.resetToken(token),
    queryFn: () => validateResetToken(token),
  });
  const error = validateQuery.error instanceof ApiError ? validateQuery.error : null;

  return {
    isPending: validateQuery.isPending,
    email: validateQuery.data?.email,
    error,
    isExpired: error?.code === "RESET_TOKEN_EXPIRED",
  };
};
