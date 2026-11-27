import { isUniqueViolation } from "../../shared/errors/database-error";
import type { CreateGoalCommand } from "../commands/create-goal.command";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import {
  GOAL_TITLE_CONSTRAINT,
  type GoalsSharedService,
  goalTitleTaken,
} from "../services/goals-shared.service";

export class CreateGoalHandler {
  constructor(
    private readonly goalsRepository: GoalsRepositoryInterface,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: CreateGoalCommand) {
    const title = command.title.trim();

    await this.goalsSharedService.ensureTitleAvailable(command.userId, title);

    const goal = await this.goalsRepository
      .create(command.userId, {
        title,
        weeklyFrequency: command.weeklyFrequency,
      })
      .catch((error) => {
        if (isUniqueViolation(error, GOAL_TITLE_CONSTRAINT)) {
          throw goalTitleTaken(title);
        }
        throw error;
      });

    return this.goalsSharedService.buildGoalResult(
      command.userId,
      goal.id,
      command.week,
    );
  }
}
