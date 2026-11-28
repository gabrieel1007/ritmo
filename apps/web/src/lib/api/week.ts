import type { WeekResponse } from "@ritmo/schemas";
import { queryOptions } from "@tanstack/react-query";
import { apiRequest } from "./client";
import { queryKeys } from "./query-keys";

export const getWeek = () => apiRequest<WeekResponse>("/week");

export const weekQueryOptions = queryOptions({
  queryKey: queryKeys.week,
  queryFn: getWeek,
});
