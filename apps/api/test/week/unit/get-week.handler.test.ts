import { beforeEach, describe, expect, it } from "bun:test";
import { GetWeekHandler } from "../../../src/modules/week/handlers/get-week.handler";
import { GetWeekQuery } from "../../../src/modules/week/queries/get-week.query";
import { WeekSharedService } from "../../../src/modules/week/services/week-shared.service";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { InMemoryWeekRepository } from "../../mocks/in-memory-week.repository";
import { testWeek } from "../../setup/calendar-fixture";

describe("GetWeekHandler", () => {
  let handler: GetWeekHandler;

  beforeEach(() => {
    handler = new GetWeekHandler(
      new WeekSharedService(new InMemoryWeekRepository(), new InMemoryGoalsRepository()),
    );
  });

  it("should return the week dates with the summary, goals and history", async () => {
    const result = await handler.execute(new GetWeekQuery("user-id", testWeek));

    expect(result).toEqual({
      ...testWeek,
      summary: { completed: 0, total: 0, percentage: 0, isClosed: false },
      goals: [],
      history: [],
    });
  });
});
