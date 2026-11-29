import { AppError } from "../../shared/errors/app-error";
import type { DeleteGoalCommand } from "../commands/delete-goal.command";
import type { IGoalsRepository } from "../interfaces/goals.interface";

export class DeleteGoalHandler {
  constructor(private readonly goalsRepository: IGoalsRepository) {}

  async execute(command: DeleteGoalCommand) {
    const wasDeleted = await this.goalsRepository.delete(command.userId, command.goalId);

    if (!wasDeleted) {
      throw new AppError("GOAL_NOT_FOUND", 404, "Goal not found");
    }
  }
}
