import type { CalendarWeek, HistoryItemResponse } from "@ritmo/schemas";
import type { IGoalsRepository } from "../../goals/interfaces/goals.interface";

export interface IWeekRepository {
  findHistory(userId: string, week: CalendarWeek): Promise<HistoryItemResponse[]>;
}

export type GoalsProgressReader = Pick<IGoalsRepository, "findProgress">;
