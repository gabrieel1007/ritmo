import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class ListGoalsQuery {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
  ) {}
}
