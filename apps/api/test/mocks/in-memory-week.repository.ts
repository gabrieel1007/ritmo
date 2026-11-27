import type { CalendarWeek } from "../../src/modules/shared/interfaces/calendar.interface";
import type {
  GoalProgressResponse,
  HistoryItemResponse,
} from "../../src/modules/shared/interfaces/responses.interface";
import type { WeekRepositoryInterface } from "../../src/modules/week/interfaces/week.interface";

export class InMemoryWeekRepository implements WeekRepositoryInterface {
  goalsProgress: GoalProgressResponse[] = [];
  history: HistoryItemResponse[] = [];
  requestedWeeks: CalendarWeek[] = [];

  async findGoalsProgress(_userId: string, week: CalendarWeek) {
    this.requestedWeeks.push(week);
    return this.goalsProgress;
  }

  async findHistory(_userId: string, week: CalendarWeek) {
    this.requestedWeeks.push(week);
    return this.history;
  }
}
