import { AppError } from "../../shared/errors/app-error";
import { summarizeWeek } from "../../shared/helpers/week-progress";
import type { CalendarWeek } from "../../shared/interfaces/calendar.interface";
import type { GoalResultResponse } from "../../shared/interfaces/responses.interface";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";

export const GOAL_TITLE_CONSTRAINT = "goals_user_title_uq";

export const goalTitleTaken = (title: string) =>
  new AppError("GOAL_TITLE_TAKEN", 409, `A goal named "${title}" already exists`, {
    title,
  });

export class GoalsSharedService {
  constructor(private readonly goalsRepository: GoalsRepositoryInterface) {}

  async findOwnedGoalOrFail(userId: string, goalId: string) {
    const goal = await this.goalsRepository.findOwned(userId, goalId);
    if (!goal) throw new AppError("GOAL_NOT_FOUND", 404, "Goal not found");
    return goal;
  }

  async ensureTitleAvailable(userId: string, title: string, ignoreGoalId?: string) {
    const existing = await this.goalsRepository.findByTitle(
      userId,
      title,
      ignoreGoalId,
    );
    if (existing) throw goalTitleTaken(title);
  }

  async buildGoalResult(
    userId: string,
    goalId: string,
    week: CalendarWeek,
  ): Promise<GoalResultResponse> {
    const progress = await this.goalsRepository.findProgress(userId, week);
    const goal = progress.find((item) => item.id === goalId);

    if (!goal) throw new AppError("GOAL_NOT_FOUND", 404, "Goal not found");

    return { goal, summary: summarizeWeek(progress) };
  }
}
