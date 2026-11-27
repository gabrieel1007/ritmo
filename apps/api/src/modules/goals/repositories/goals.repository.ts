import { and, between, count, eq, ne, sql } from "drizzle-orm";
import type { Database } from "../../shared/database";
import { selectGoalsProgress } from "../../shared/database/queries/goals-progress.query";
import { goalCompletions, goals } from "../../shared/database/schema";
import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import type { CreateGoalDto, UpdateGoalDto } from "../schemas/goals.schemas";

export class GoalsRepository implements GoalsRepositoryInterface {
  constructor(private readonly database: Database) {}

  findOwned(userId: string, goalId: string) {
    return this.database.query.goals.findFirst({
      where: and(eq(goals.id, goalId), eq(goals.userId, userId)),
    });
  }

  findByTitle(userId: string, title: string, ignoreGoalId?: string) {
    return this.database.query.goals.findFirst({
      where: and(
        eq(goals.userId, userId),
        sql`lower(${goals.title}) = lower(${title})`,
        ignoreGoalId ? ne(goals.id, ignoreGoalId) : undefined,
      ),
    });
  }

  async create(userId: string, data: CreateGoalDto) {
    const [goal] = await this.database
      .insert(goals)
      .values({ userId, ...data })
      .returning();

    return goal;
  }

  async update(userId: string, goalId: string, data: UpdateGoalDto) {
    await this.database
      .update(goals)
      .set(data)
      .where(and(eq(goals.id, goalId), eq(goals.userId, userId)));
  }

  async delete(userId: string, goalId: string) {
    const deleted = await this.database
      .delete(goals)
      .where(and(eq(goals.id, goalId), eq(goals.userId, userId)))
      .returning({ id: goals.id });

    return deleted.length > 0;
  }

  findProgress(userId: string, week: CalendarWeek) {
    return selectGoalsProgress(this.database, userId, week);
  }

  async countCompletionsInWeek(goalId: string, week: CalendarWeek) {
    const [result] = await this.database
      .select({ value: count() })
      .from(goalCompletions)
      .where(
        and(
          eq(goalCompletions.goalId, goalId),
          between(goalCompletions.completedOn, week.weekStart, week.weekEnd),
        ),
      );

    return result.value;
  }

  async createCompletion(userId: string, goalId: string, completedOn: string) {
    const [completion] = await this.database
      .insert(goalCompletions)
      .values({ userId, goalId, completedOn })
      .onConflictDoNothing({
        target: [goalCompletions.goalId, goalCompletions.completedOn],
      })
      .returning({
        id: goalCompletions.id,
        goalId: goalCompletions.goalId,
        completedOn: goalCompletions.completedOn,
        completedAt: goalCompletions.completedAt,
      });

    return completion;
  }

  findCompletion(userId: string, goalId: string, completionId: string) {
    return this.database.query.goalCompletions.findFirst({
      where: and(
        eq(goalCompletions.id, completionId),
        eq(goalCompletions.goalId, goalId),
        eq(goalCompletions.userId, userId),
      ),
    });
  }

  async deleteCompletion(completionId: string) {
    await this.database
      .delete(goalCompletions)
      .where(eq(goalCompletions.id, completionId));
  }
}
