import type { WeekResponse } from "@ritmo/schemas";
import { queryOptions } from "@tanstack/react-query";
import { apiRequest } from "./client";
import { queryKeys } from "./query-keys";

let weekFetchedAt = 0;

export const getWeekFetchedAt = () => weekFetchedAt;

export const getWeek = async () => {
  const week = await apiRequest<WeekResponse>("/week");
  weekFetchedAt = Date.now();
  return week;
};

export const weekQueryOptions = queryOptions({
  queryKey: queryKeys.week,
  queryFn: getWeek,
});
