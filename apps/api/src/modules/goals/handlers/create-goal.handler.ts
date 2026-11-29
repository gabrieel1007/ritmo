import type { CreateGoalCommand } from "../commands/create-goal.command";
import type { IGoalsRepository } from "../interfaces/goals.interface";
import type { GoalsSharedService } from "../services/goals-shared.service";

export class CreateGoalHandler {
  constructor(
    private readonly goalsRepository: IGoalsRepository,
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
      .catch((error) => this.goalsSharedService.rethrowTitleConflict(error, title));

    return this.goalsSharedService.buildGoalResult(command.userId, goal.id, command.week);
  }
}
