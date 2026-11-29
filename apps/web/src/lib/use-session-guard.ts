import { useQuery } from "@tanstack/react-query";
import { ApiError } from "../api/client";
import { meQueryOptions } from "../api/users";

export const useSessionGuard = () => {
  const meQuery = useQuery(meQueryOptions);
  const error = meQuery.error instanceof ApiError ? meQuery.error : null;

  return {
    isPending: meQuery.isPending,
    user: meQuery.data?.user,
    error,
    isUnauthorized: error?.status === 401,
    isSessionExpired: error?.code === "SESSION_EXPIRED",
  };
};
