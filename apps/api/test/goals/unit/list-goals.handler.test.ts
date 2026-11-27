import { beforeEach, describe, expect, it } from "bun:test";
import { ListGoalsHandler } from "../../../src/modules/goals/handlers/list-goals.handler";
import { ListGoalsQuery } from "../../../src/modules/goals/queries/list-goals.query";
import { testWeek } from "../../setup/calendar-fixture";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";

describe("ListGoalsHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: ListGoalsHandler;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new ListGoalsHandler(goalsRepository);
  });

  it("should list the user goals with the totals", async () => {
    goalsRepository.seedGoal("user-id", "Meditar", 5);
    goalsRepository.seedGoal("user-id", "Nadar", 2);
    goalsRepository.seedGoal("other-user", "Ler", 7);

    const result = await handler.execute(new ListGoalsQuery("user-id", testWeek));

    expect(result.summary).toEqual({ goalsCount: 2, totalWeeklyFrequency: 7 });
    expect(result.goals.map((goal) => goal.title)).toEqual(["Meditar", "Nadar"]);
  });

  it("should return an empty list when the user has no goals", async () => {
    const result = await handler.execute(new ListGoalsQuery("user-id", testWeek));

    expect(result).toEqual({ summary: { goalsCount: 0, totalWeeklyFrequency: 0 }, goals: [] });
  });
});
