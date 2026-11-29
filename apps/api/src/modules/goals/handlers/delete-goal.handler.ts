import type { DeleteGoalCommand } from "../commands/delete-goal.command";
import type { IGoalsRepository } from "../interfaces/goals.interface";
import { goalNotFound } from "../services/goals-shared.service";

export class DeleteGoalHandler {
  constructor(private readonly goalsRepository: IGoalsRepository) {}

  async execute(command: DeleteGoalCommand) {
    const wasDeleted = await this.goalsRepository.delete(command.userId, command.goalId);

    if (!wasDeleted) throw goalNotFound();
  }
}
