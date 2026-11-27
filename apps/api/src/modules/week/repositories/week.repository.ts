import { and, between, desc, eq } from "drizzle-orm";
import type { Database } from "../../shared/database";
import { goalCompletions, goals } from "../../shared/database/schema";
import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";
import type { WeekRepositoryInterface } from "../interfaces/week.interface";

export class WeekRepository implements WeekRepositoryInterface {
  constructor(private readonly database: Database) {}

  findHistory(userId: string, week: CalendarWeek) {
    return this.database
      .select({
        id: goalCompletions.id,
        goalId: goalCompletions.goalId,
        goalTitle: goals.title,
        completedOn: goalCompletions.completedOn,
        completedAt: goalCompletions.completedAt,
      })
      .from(goalCompletions)
      .innerJoin(goals, eq(goals.id, goalCompletions.goalId))
      .where(
        and(
          eq(goalCompletions.userId, userId),
          between(goalCompletions.completedOn, week.weekStart, week.weekEnd),
        ),
      )
      .orderBy(desc(goalCompletions.completedAt));
  }
}
