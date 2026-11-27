import type { CalendarWeek } from "@ritmo/schemas";
import { summarizeWeek } from "../../goals/helpers/week-progress";
import type {
  GoalsProgressReader,
  WeekRepositoryInterface,
} from "../interfaces/week.interface";

export class WeekSharedService {
  constructor(
    private readonly weekRepository: WeekRepositoryInterface,
    private readonly goalsProgressReader: GoalsProgressReader,
  ) {}

  async loadWeek(userId: string, week: CalendarWeek) {
    const [goals, history] = await Promise.all([
      this.goalsProgressReader.findProgress(userId, week),
      this.weekRepository.findHistory(userId, week),
    ]);

    return { summary: summarizeWeek(goals), goals, history };
  }
}
