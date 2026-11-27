import type { GetWeekQuery } from "../queries/get-week.query";
import type { WeekSharedService } from "../services/week-shared.service";

export class GetWeekHandler {
  constructor(private readonly weekSharedService: WeekSharedService) {}

  async execute(query: GetWeekQuery) {
    const data = await this.weekSharedService.loadWeek(query.userId, query.week);
    return { ...query.week, ...data };
  }
}
