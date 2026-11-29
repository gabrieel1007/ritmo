import type { CalendarWeek } from "@ritmo/schemas";

export class CreateGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly title: string,
    readonly weeklyFrequency: number,
  ) {}
}
