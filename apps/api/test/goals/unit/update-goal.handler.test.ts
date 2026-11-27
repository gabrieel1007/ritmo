import { beforeEach, describe, expect, it } from "bun:test";
import { UpdateGoalCommand } from "../../../src/modules/goals/commands/update-goal.command";
import { UpdateGoalHandler } from "../../../src/modules/goals/handlers/update-goal.handler";
import { GoalsSharedService } from "../../../src/modules/goals/services/goals-shared.service";
import type { Goal } from "../../../src/modules/shared/database/schema";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { testWeek, yesterday } from "../../setup/calendar-fixture";

describe("UpdateGoalHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: UpdateGoalHandler;
  let goal: Goal;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new UpdateGoalHandler(goalsRepository, new GoalsSharedService(goalsRepository));
    goal = goalsRepository.seedGoal("user-id", "Meditar", 5);
  });

  const update = (title?: string, weeklyFrequency?: number, userId = "user-id") =>
    handler.execute(new UpdateGoalCommand(userId, testWeek, goal.id, title, weeklyFrequency));

  it("should change only the fields that were sent", async () => {
    const result = await update(undefined, 3);

    expect(result.goal).toMatchObject({ title: "Meditar", weeklyFrequency: 3 });
  });

  it("should keep the completions and close the goal when the new frequency is reached", async () => {
    goalsRepository.seedCompletion(goal, yesterday);
    goalsRepository.seedCompletion(goal, testWeek.today);

    const result = await update(undefined, 2);

    expect(result.goal).toMatchObject({ completedCount: 2, isCompleted: true });
  });

  it("should allow keeping the same title", async () => {
    const result = await update("MEDITAR");

    expect(result.goal.title).toBe("MEDITAR");
  });

  it("should reject a title used by another goal of the user", async () => {
    goalsRepository.seedGoal("user-id", "Nadar");

    const promise = update("nadar");

    await expect(promise).rejects.toMatchObject({ code: "GOAL_TITLE_TAKEN", status: 409 });
  });

  it("should not update a goal from another user", async () => {
    const promise = update("Ler", undefined, "other-user");

    await expect(promise).rejects.toMatchObject({ code: "GOAL_NOT_FOUND", status: 404 });
    expect(goal.title).toBe("Meditar");
  });
});
