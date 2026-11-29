import type { CalendarWeek, GoalResultResponse } from "@ritmo/schemas";
import { AppError } from "../../shared/errors/app-error";
import { isUniqueViolation } from "../../shared/errors/database-error";
import { summarizeWeek } from "../helpers/week-progress";
import type { IGoalsRepository } from "../interfaces/goals.interface";

export const GOAL_TITLE_CONSTRAINT = "goals_user_title_uq";

export const goalTitleTaken = (title: string) =>
  new AppError("GOAL_TITLE_TAKEN", 409, `A goal named "${title}" already exists`, {
    title,
  });

export const goalNotFound = () => new AppError("GOAL_NOT_FOUND", 404, "Goal not found");

export class GoalsSharedService {
  constructor(private readonly goalsRepository: IGoalsRepository) {}

  async findOwnedGoalOrFail(userId: string, goalId: string) {
    const goal = await this.goalsRepository.findOwned(userId, goalId);
    if (!goal) throw goalNotFound();
    return goal;
  }

  async ensureTitleAvailable(userId: string, title: string, ignoreGoalId?: string) {
    const existing = await this.goalsRepository.findByTitle(userId, title, ignoreGoalId);
    if (existing) throw goalTitleTaken(title);
  }

  rethrowTitleConflict(error: unknown, title: string): never {
    if (isUniqueViolation(error, GOAL_TITLE_CONSTRAINT)) throw goalTitleTaken(title);
    throw error;
  }

  async buildGoalResult(
    userId: string,
    goalId: string,
    week: CalendarWeek,
  ): Promise<GoalResultResponse> {
    const progress = await this.goalsRepository.findProgress(userId, week);
    const goal = progress.find((item) => item.id === goalId);

    if (!goal) throw goalNotFound();

    return { goal, summary: summarizeWeek(progress) };
  }
}
