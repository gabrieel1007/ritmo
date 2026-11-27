import type { CalendarWeek, HistoryItemResponse } from "@ritmo/schemas";
import type { GoalsRepositoryInterface } from "../../goals/interfaces/goals.interface";

export interface WeekRepositoryInterface {
  findHistory(userId: string, week: CalendarWeek): Promise<HistoryItemResponse[]>;
}

export type GoalsProgressReader = Pick<GoalsRepositoryInterface, "findProgress">;
