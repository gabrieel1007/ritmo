import type { CalendarWeek } from "@ritmo/schemas";

export class CompleteGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
  ) {}
}
