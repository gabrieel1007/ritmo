import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class GetWeekQuery {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
  ) {}
}
