import { beforeEach, describe, expect, it } from "bun:test";
import {
  GOAL_TITLE_CONSTRAINT,
  GoalsSharedService,
} from "../../../src/modules/goals/services/goals-shared.service";
import { InMemoryGoalsRepository } from "../../mocks/in-memory-goals.repository";
import { testWeek } from "../../setup/calendar-fixture";

describe("GoalsSharedService", () => {
  let goalsRepository: InMemoryGoalsRepository;
  let goalsSharedService: GoalsSharedService;

  beforeEach(() => {
    goalsRepository = new InMemoryGoalsRepository();
    goalsSharedService = new GoalsSharedService(goalsRepository);
  });

  it("should return a goal that belongs to the user", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Meditar");

    expect(await goalsSharedService.findOwnedGoalOrFail("user-id", goal.id)).toEqual(goal);
  });

  it("should not return a goal from another user", async () => {
    const goal = goalsRepository.seedGoal("other-user", "Meditar");

    const promise = goalsSharedService.findOwnedGoalOrFail("user-id", goal.id);

    await expect(promise).rejects.toMatchObject({ code: "GOAL_NOT_FOUND", status: 404 });
  });

  it("should reject a title already used by the user, ignoring case", async () => {
    goalsRepository.seedGoal("user-id", "Meditar");

    const promise = goalsSharedService.ensureTitleAvailable("user-id", "MEDITAR");

    await expect(promise).rejects.toMatchObject({ code: "GOAL_TITLE_TAKEN", status: 409 });
  });

  it("should allow the same title for another user or for the goal itself", async () => {
    const goal = goalsRepository.seedGoal("user-id", "Meditar");

    await goalsSharedService.ensureTitleAvailable("other-user", "Meditar");
    await goalsSharedService.ensureTitleAvailable("user-id", "Meditar", goal.id);
  });

  it("should build the goal progress with the week summary", async () => {
    const meditate = goalsRepository.seedGoal("user-id", "Meditar", 5);
    const swim = goalsRepository.seedGoal("user-id", "Nadar", 2);
    goalsRepository.seedCompletion(meditate, testWeek.today);
    goalsRepository.seedCompletion(swim, testWeek.weekStart);
    goalsRepository.seedCompletion(swim, testWeek.today);

    const result = await goalsSharedService.buildGoalResult("user-id", meditate.id, testWeek);

    expect(result.goal).toMatchObject({ completedCount: 1, doneToday: true, isCompleted: false });
    expect(result.summary).toEqual({ completed: 3, total: 7, percentage: 43, isClosed: false });
  });

  it("should turn a title unique violation into GOAL_TITLE_TAKEN", () => {
    const violation = { code: "23505", constraint_name: GOAL_TITLE_CONSTRAINT };

    expect(() => goalsSharedService.rethrowTitleConflict(violation, "Meditar")).toThrow(
      expect.objectContaining({ code: "GOAL_TITLE_TAKEN", status: 409 }),
    );
  });

  it("should rethrow any other error unchanged", () => {
    const failure = new Error("connection lost");

    expect(() => goalsSharedService.rethrowTitleConflict(failure, "Meditar")).toThrow(failure);
  });
});
