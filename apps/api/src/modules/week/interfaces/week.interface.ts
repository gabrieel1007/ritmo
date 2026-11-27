import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";
import type {
  GoalProgressResponse,
  HistoryItemResponse,
} from "../../shared/interfaces/responses.interface";

export interface WeekRepositoryInterface {
  findGoalsProgress(
    userId: string,
    week: CalendarWeek,
  ): Promise<GoalProgressResponse[]>;
  findHistory(userId: string, week: CalendarWeek): Promise<HistoryItemResponse[]>;
}
