import { beforeEach, describe, expect, it } from "bun:test";
import { UndoCompletionCommand } from "../../../src/modules/goals/commands/undo-completion.command";
import { UndoCompletionHandler } from "../../../src/modules/goals/handlers/undo-completion.handler";
import { GoalsSharedService } from "../../../src/modules/goals/services/goals-shared.service";
import type { Goal } from "../../../src/modules/shared/database/schema";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { previousWeekDay, testWeek } from "../../setup/calendar-fixture";

describe("UndoCompletionHandler", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let handler: UndoCompletionHandler;
  let goal: Goal;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    handler = new UndoCompletionHandler(goalsRepository, new GoalsSharedService(goalsRepository));
    goal = goalsRepository.seedGoal("user-id", "Meditar", 5);
  });

  const undo = (completionId: string, userId = "user-id") =>
    handler.execute(new UndoCompletionCommand(userId, testWeek, goal.id, completionId));

  it("should remove the completion and free the goal for today", async () => {
    const completion = goalsRepository.seedCompletion(goal, testWeek.today);

    const result = await undo(completion.id);

    expect(goalsRepository.completions).toHaveLength(0);
    expect(result.goal).toMatchObject({ completedCount: 0, doneToday: false });
    expect(result.summary.completed).toBe(0);
  });

  it("should not undo a completion from a previous week", async () => {
    const completion = goalsRepository.seedCompletion(goal, previousWeekDay);

    const promise = undo(completion.id);

    await expect(promise).rejects.toMatchObject({
      code: "COMPLETION_NOT_IN_CURRENT_WEEK",
      status: 422,
    });
    expect(goalsRepository.completions).toHaveLength(1);
  });

  it("should not undo a completion from another user", async () => {
    const completion = goalsRepository.seedCompletion(goal, testWeek.today);

    const promise = undo(completion.id, "other-user");

    await expect(promise).rejects.toMatchObject({ code: "COMPLETION_NOT_FOUND", status: 404 });
  });

  it("should fail for an unknown completion", async () => {
    const promise = undo("missing-id");

    await expect(promise).rejects.toMatchObject({ code: "COMPLETION_NOT_FOUND" });
  });
});
