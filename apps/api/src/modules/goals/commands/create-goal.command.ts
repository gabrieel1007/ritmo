import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class CreateGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly title: string,
    readonly weeklyFrequency: number,
  ) {}
}
