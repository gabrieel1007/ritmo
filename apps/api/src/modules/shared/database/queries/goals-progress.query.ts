import { and, asc, between, eq, sql } from "drizzle-orm";
import type { Database } from "..";
import type { CalendarWeek } from "../../interfaces/calendar.interface";
import type { GoalProgressResponse } from "../../interfaces/responses.interface";
import { goalCompletions, goals } from "../schema";

export const selectGoalsProgress = async (
  database: Database,
  userId: string,
  week: CalendarWeek,
): Promise<GoalProgressResponse[]> => {
  const rows = await database
    .select({
      id: goals.id,
      title: goals.title,
      weeklyFrequency: goals.weeklyFrequency,
      completedCount: sql<number>`count(${goalCompletions.id})::int`,
      doneToday: sql<boolean>`coalesce(bool_or(${goalCompletions.completedOn} = ${week.today}), false)`,
    })
    .from(goals)
    .leftJoin(
      goalCompletions,
      and(
        eq(goalCompletions.goalId, goals.id),
        between(goalCompletions.completedOn, week.weekStart, week.weekEnd),
      ),
    )
    .where(eq(goals.userId, userId))
    .groupBy(goals.id)
    .orderBy(asc(goals.createdAt), asc(goals.id));

  return rows.map((row) => ({
    ...row,
    isCompleted: row.completedCount >= row.weeklyFrequency,
  }));
};
