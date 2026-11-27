import type { CalendarWeek, HistoryItemResponse } from "@ritmo/schemas";
import type { WeekRepositoryInterface } from "../../src/modules/week/interfaces/week.interface";

export class InMemoryWeekRepository implements WeekRepositoryInterface {
  history: HistoryItemResponse[] = [];
  requestedWeeks: CalendarWeek[] = [];

  async findHistory(_userId: string, week: CalendarWeek) {
    this.requestedWeeks.push(week);
    return this.history;
  }
}
