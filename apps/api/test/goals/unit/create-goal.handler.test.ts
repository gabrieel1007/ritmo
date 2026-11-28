import { beforeEach, describe, expect, it } from "bun:test";
import { CreateGoalCommand } from "../../../src/modules/goals/commands/create-goal.command";
import { CreateGoalHandler } from "../../../src/modules/goals/handlers/create-goal.handler";
import { GoalsSharedService } from "../../../src/modules/goals/services/goals-shared.service";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { testWeek } from "../../setup/calendar-fixture";

describe("CreateGoalHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: CreateGoalHandler;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new CreateGoalHandler(goalsRepository, new GoalsSharedService(goalsRepository));
  });

  it("should create the goal with a trimmed title and return the week summary", async () => {
    const result = await handler.execute(
      new CreateGoalCommand("user-id", testWeek, "  Meditar  ", 5),
    );

    expect(result.goal).toMatchObject({
      title: "Meditar",
      weeklyFrequency: 5,
      completedCount: 0,
      doneToday: false,
      isCompleted: false,
    });
    expect(result.summary).toEqual({ completed: 0, total: 5, percentage: 0, isClosed: false });
    expect(goalsRepository.goals).toHaveLength(1);
  });

  it("should reject a title the user already has", async () => {
    goalsRepository.seedGoal("user-id", "Meditar");

    const promise = handler.execute(new CreateGoalCommand("user-id", testWeek, "meditar", 3));

    await expect(promise).rejects.toMatchObject({ code: "GOAL_TITLE_TAKEN", status: 409 });
    expect(goalsRepository.goals).toHaveLength(1);
  });
});
