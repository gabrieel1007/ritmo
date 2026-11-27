import { AppError } from "../../shared/errors/app-error";
import { isWithinWeek } from "../../shared/helpers/calendar";
import type { UndoCompletionCommand } from "../commands/undo-completion.command";
import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import type { GoalsSharedService } from "../services/goals-shared.service";

export class UndoCompletionHandler {
  constructor(
    private readonly goalsRepository: GoalsRepositoryInterface,
    private readonly goalsSharedService: GoalsSharedService,
  ) {}

  async execute(command: UndoCompletionCommand) {
    const { userId, goalId, completionId, week } = command;

    const completion = await this.goalsRepository.findCompletion(
      userId,
      goalId,
      completionId,
    );

    if (!completion) {
      throw new AppError("COMPLETION_NOT_FOUND", 404, "Completion not found");
    }

    if (!isWithinWeek(completion.completedOn, week)) {
      throw new AppError(
        "COMPLETION_NOT_IN_CURRENT_WEEK",
        422,
        "Only completions from the current week can be undone",
      );
    }

    await this.goalsRepository.deleteCompletion(completionId);

    return this.goalsSharedService.buildGoalResult(userId, goalId, week);
  }
}
