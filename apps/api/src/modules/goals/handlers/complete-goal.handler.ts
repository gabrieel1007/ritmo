import { AppError } from "../../shared/errors/app-error";
import type { CompleteGoalCommand } from "../commands/complete-goal.command";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import type { GoalsSharedService } from "../services/goals-shared.service";

export class CompleteGoalHandler {
  constructor(
    private readonly goalsRepository: GoalsRepositoryInterface,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: CompleteGoalCommand) {
    const { userId, goalId, week } = command;
    const goal = await this.goalsSharedService.findOwnedGoalOrFail(userId, goalId);

    const completedThisWeek = await this.goalsRepository.countCompletionsInWeek(
      goalId,
      week,
    );

    if (completedThisWeek >= goal.weeklyFrequency) {
      throw new AppError(
        "GOAL_ALREADY_COMPLETED",
        409,
        `"${goal.title}" is already completed this week`,
        { goalTitle: goal.title, weeklyFrequency: goal.weeklyFrequency },
      );
    }

    const completion = await this.goalsRepository.createCompletion(
      userId,
      goalId,
      week.today,
    );

    if (!completion) {
      throw new AppError(
        "ALREADY_DONE_TODAY",
        409,
        `"${goal.title}" was already completed today`,
        { goalTitle: goal.title },
      );
    }

    const result = await this.goalsSharedService.buildGoalResult(
      userId,
      goalId,
      week,
    );

    return { completion, ...result };
  }
}
