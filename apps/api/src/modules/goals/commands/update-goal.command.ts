import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class UpdateGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
    readonly title: string | undefined,
    readonly weeklyFrequency: number | undefined,
  ) {}
}
