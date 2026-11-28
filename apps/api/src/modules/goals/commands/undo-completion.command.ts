import type { CalendarWeek } from "@ritmo/schemas";

export class UndoCompletionCommand {
  constructor(
    readonly userId: string,
    readonly week: CalendarWeek,
    readonly goalId: string,
    readonly completionId: string,
  ) {}
}
