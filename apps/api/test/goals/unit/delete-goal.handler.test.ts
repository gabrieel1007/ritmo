import { beforeEach, describe, expect, it } from "bun:test";
import { DeleteGoalCommand } from "../../../src/modules/goals/commands/delete-goal.command";
import { DeleteGoalHandler } from "../../../src/modules/goals/handlers/delete-goal.handler";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { testWeek } from "../../setup/calendar-fixture";

describe("DeleteGoalHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: DeleteGoalHandler;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new DeleteGoalHandler(goalsRepository);
  });

  it("should delete the goal and its completions", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Meditar");
    goalsRepository.seedCompletion(goal, testWeek.today);

    await handler.execute(new DeleteGoalCommand("user-id", goal.id));

    expect(goalsRepository.goals).toHaveLength(0);
    expect(goalsRepository.completions).toHaveLength(0);
  });

  it("should not delete a goal from another user", async () => {
    const goal = goalsRepository.seedGoal("other-user", "Meditar");

    const promise = handler.execute(new DeleteGoalCommand("user-id", goal.id));

    await expect(promise).rejects.toMatchObject({ code: "GOAL_NOT_FOUND", status: 404 });
    expect(goalsRepository.goals).toHaveLength(1);
  });
});
