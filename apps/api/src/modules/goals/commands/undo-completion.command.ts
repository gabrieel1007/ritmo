import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";

export class UndoCompletionCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
    readonly completionId: string,
  ) {}
}
