import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class CompleteGoalCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
  ) {}
}
