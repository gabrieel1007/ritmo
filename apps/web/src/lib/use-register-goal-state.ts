import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router";
import { weekQueryOptions } from "../api/week";
import { useOnline } from "./use-online";

export const useRegisterGoalState = () => {
  const location = useLocation();
  const weekQuery = useQuery(weekQueryOptions);
  const isOnline = useOnline();

  const isGoals = location.pathname === "/metas";
  const isFirstGoal = weekQuery.data?.goals.length === 0;

  return {
    week: weekQuery.data,
    isGoals,
    isFirstGoal,
    showRegister: !isFirstGoal || isGoals,
    registerDisabled: !isOnline || (!isGoals && !weekQuery.isSuccess),
  };
};
