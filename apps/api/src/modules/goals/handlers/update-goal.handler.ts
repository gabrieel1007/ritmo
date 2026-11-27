import { isUniqueViolation } from "../../shared/errors/database-error";
import type { UpdateGoalCommand } from "../commands/update-goal.command";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import {
  GOAL_TITLE_CONSTRAINT,
  type GoalsSharedService,
  goalTitleTaken,
} from "../services/goals-shared.service";

export class UpdateGoalHandler {
  constructor(
    private readonly goalsRepository: GoalsRepositoryInterface,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: UpdateGoalCommand) {
    const { userId, goalId, week } = command;
    const title = command.title?.trim();

    await this.goalsSharedService.findOwnedGoalOrFail(userId, goalId);

    if (title !== undefined) {
      await this.goalsSharedService.ensureTitleAvailable(userId, title, goalId);
    }

    await this.goalsRepository
      .update(userId, goalId, {
        title,
        weeklyFrequency: command.weeklyFrequency,
      })
      .catch((error) => {
        if (isUniqueViolation(error, GOAL_TITLE_CONSTRAINT)) {
          throw goalTitleTaken(title ?? "");
        }
        throw error;
      });

    return this.goalsSharedService.buildGoalResult(userId, goalId, week);
  }
}
