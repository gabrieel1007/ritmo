import type { GoalsRepositoryInterface } from "../../goals/interfaces/goals.interface";
import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";
import type { HistoryItemResponse } from "../../shared/interfaces/responses.interface";

export interface WeekRepositoryInterface {
  findHistory(userId: string, week: CalendarWeek): Promise<HistoryItemResponse[]>;
}

export type GoalsProgressReader = Pick<GoalsRepositoryInterface, "findProgress">;
