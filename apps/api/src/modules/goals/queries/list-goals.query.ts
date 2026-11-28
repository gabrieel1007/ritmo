import type { CalendarWeek } from "@ritmo/schemas";

export class ListGoalsQuery {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
  ) {}
}
