import type { CalendarWeek } from "@ritmo/schemas";

export class UpdateGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
    readonly title: string | undefined,
    readonly weeklyFrequency: number | undefined,
  ) {}
}
