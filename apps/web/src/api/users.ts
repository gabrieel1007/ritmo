import type { UserPayload } from "@ritmo/schemas";
import { queryOptions } from "@tanstack/react-query";
import { apiRequest } from "./client";
import { queryKeys } from "./query-keys";

export const getMe = () => apiRequest<UserPayload>("/me");

export const meQueryOptions = queryOptions({
  queryKey: queryKeys.me,
  queryFn: getMe,
});
