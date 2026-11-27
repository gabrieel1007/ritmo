import type { GoalsRepositoryInterface } from "../interfaces/goals.interface";
import type { ListGoalsQuery } from "../queries/list-goals.query";

export class ListGoalsHandler {
  constructor(private readonly goalsRepository: GoalsRepositoryInterface) {}

  async execute(query: ListGoalsQuery) {
    const goals = await this.goalsRepository.findProgress(query.userId, query.week);

    return {
      summary: {
        goalsCount: goals.length,
        totalWeeklyFrequency: goals.reduce(
          (sum, goal) => sum + goal.weeklyFrequency,
          0,
        ),
      },
      goals,
    };
  }
}
