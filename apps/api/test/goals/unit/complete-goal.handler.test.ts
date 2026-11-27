import { beforeEach, describe, expect, it } from "bun:test";
import { CompleteGoalCommand } from "../../../src/modules/goals/commands/complete-goal.command";
import { CompleteGoalHandler } from "../../../src/modules/goals/handlers/complete-goal.handler";
import { GoalsSharedService } from "../../../src/modules/goals/services/goals-shared.service";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { previousWeekDay, testWeek, yesterday } from "../../setup/calendar-fixture";

describe("CompleteGoalHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: CompleteGoalHandler;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new CompleteGoalHandler(goalsRepository, new GoalsSharedService(goalsRepository));
  });

  const complete = (goalId: string, userId = "user-id") =>
    handler.execute(new CompleteGoalCommand(userId, testWeek, goalId));

  it("should mark the goal as done today", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Meditar", 5);

    const result = await complete(goal.id);

    expect(result.completion).toMatchObject({ goalId: goal.id, completedOn: testWeek.today });
    expect(result.goal).toMatchObject({ completedCount: 1, doneToday: true });
    expect(result.summary).toMatchObject({ completed: 1, total: 5, percentage: 20 });
  });

  it("should allow marking only once per day", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Meditar", 5);
    await complete(goal.id);

    const promise = complete(goal.id);

    await expect(promise).rejects.toMatchObject({ code: "ALREADY_DONE_TODAY", status: 409 });
  });

  it("should not go over the weekly frequency", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Ligar para a vó", 1);
    goalsRepository.seedCompletion(goal, yesterday);

    const promise = complete(goal.id);

    await expect(promise).rejects.toMatchObject({
      code: "GOAL_ALREADY_COMPLETED",
      status: 409,
      details: { goalTitle: "Ligar para a vó", weeklyFrequency: 1 },
    });
  });

  it("should not count completions from previous weeks", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Ligar para a vó", 1);
    goalsRepository.seedCompletion(goal, previousWeekDay);

    const result = await complete(goal.id);

    expect(result.goal).toMatchObject({ completedCount: 1, isCompleted: true });
  });

  it("should not mark a goal from another user", async () => {
    const goal = goalsRepository.seedGoal("other-user", "Meditar");

    const promise = complete(goal.id);

    await expect(promise).rejects.toMatchObject({ code: "GOAL_NOT_FOUND", status: 404 });
  });
});
