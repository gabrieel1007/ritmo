import type { CalendarWeek } from "@ritmo/schemas";

export class GetWeekQuery {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
  ) {}
}
