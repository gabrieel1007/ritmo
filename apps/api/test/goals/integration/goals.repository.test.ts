import { beforeEach, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { GoalsRepository } from "../../../src/modules/goals/repositories/goals.repository";
import { GOAL_TITLE_CONSTRAINT } from "../../../src/modules/goals/services/goals-shared.service";
import { db } from "../../../src/modules/shared/database";
import { goalCompletions, type User } from "../../../src/modules/shared/database/schema";
import { isUniqueViolation } from "../../../src/modules/shared/errors/database-error";
import { previousWeekDay, testWeek, yesterday } from "../../setup/calendar-fixture";
import { createCompletion, createGoal, createUser } from "../../setup/factories";
import { useTestDatabase } from "../../setup/test-database";

describe("GoalsRepository", () => {
  useTestDatabase();

  const goalsRepository = new GoalsRepository(db);
  let user: User;

  beforeEach(async () => {
    user = await createUser();
  });

  it("should create a goal and find it only for its owner", async () => {
    const goal = await goalsRepository.create(user.id, { title: "Meditar", weeklyFrequency: 5 });
    const otherUser = await createUser();

    expect(await goalsRepository.findOwned(user.id, goal.id)).toMatchObject({ title: "Meditar" });
    expect(await goalsRepository.findOwned(otherUser.id, goal.id)).toBeUndefined();
  });

  it("should find titles ignoring case and the given goal", async () => {
    const goal = await createGoal(user.id, { title: "Meditar" });

    expect(await goalsRepository.findByTitle(user.id, "MEDITAR")).toMatchObject({ id: goal.id });
    expect(await goalsRepository.findByTitle(user.id, "meditar", goal.id)).toBeUndefined();
  });

  it("should block duplicated titles in the database with a known constraint", async () => {
    await createGoal(user.id, { title: "Meditar" });

    const error = await goalsRepository
      .create(user.id, { title: "MEDITAR", weeklyFrequency: 3 })
      .catch((caught: unknown) => caught);

    expect(isUniqueViolation(error, GOAL_TITLE_CONSTRAINT)).toBeTrue();
  });

  it("should block a weekly frequency outside 1 to 7", async () => {
    await expect(
      goalsRepository.create(user.id, { title: "Nadar", weeklyFrequency: 8 }),
    ).rejects.toThrow();
  });

  it("should update only the sent fields", async () => {
    const goal = await createGoal(user.id, { title: "Meditar", weeklyFrequency: 5 });

    await goalsRepository.update(user.id, goal.id, { weeklyFrequency: 2 });

    expect(await goalsRepository.findOwned(user.id, goal.id)).toMatchObject({
      title: "Meditar",
      weeklyFrequency: 2,
    });
  });

  it("should delete the goal with its completions", async () => {
    const goal = await createGoal(user.id);
    await createCompletion(goal, testWeek.today);

    expect(await goalsRepository.delete(user.id, goal.id)).toBeTrue();
    expect(await goalsRepository.delete(user.id, goal.id)).toBeFalse();

    const remaining = await db
      .select()
      .from(goalCompletions)
      .where(eq(goalCompletions.goalId, goal.id));
    expect(remaining).toHaveLength(0);
  });

  it("should calculate the progress of the week only", async () => {
    const meditate = await createGoal(user.id, { title: "Meditar", weeklyFrequency: 5 });
    const swim = await createGoal(user.id, { title: "Nadar", weeklyFrequency: 2 });
    await createCompletion(meditate, testWeek.today);
    await createCompletion(meditate, yesterday);
    await createCompletion(meditate, previousWeekDay);
    await createCompletion(swim, yesterday);

    const progress = await goalsRepository.findProgress(user.id, testWeek);

    expect(progress).toEqual([
      expect.objectContaining({
        id: meditate.id,
        completedCount: 2,
        doneToday: true,
        isCompleted: false,
      }),
      expect.objectContaining({
        id: swim.id,
        completedCount: 1,
        doneToday: false,
        isCompleted: false,
      }),
    ]);
    expect(await goalsRepository.countCompletionsInWeek(meditate.id, testWeek)).toBe(2);
  });

  it("should mark a goal as completed when it reaches the weekly frequency", async () => {
    const goal = await createGoal(user.id, { title: "Meditar", weeklyFrequency: 1 });
    await createCompletion(goal, testWeek.today);

    const progress = await goalsRepository.findProgress(user.id, testWeek);

    expect(progress).toEqual([
      {
        id: goal.id,
        title: "Meditar",
        weeklyFrequency: 1,
        completedCount: 1,
        doneToday: true,
        isCompleted: true,
      },
    ]);
  });

  it("should create one completion per goal per day", async () => {
    const goal = await createGoal(user.id);

    const first = await goalsRepository.createCompletion(user.id, goal.id, testWeek.today);
    const second = await goalsRepository.createCompletion(user.id, goal.id, testWeek.today);

    expect(first).toMatchObject({ goalId: goal.id, completedOn: testWeek.today });
    expect(second).toBeUndefined();
  });

  it("should find and delete a completion of the user", async () => {
    const goal = await createGoal(user.id);
    const completion = await createCompletion(goal, testWeek.today);
    const otherUser = await createUser();

    expect(
      await goalsRepository.findCompletion(otherUser.id, goal.id, completion.id),
    ).toBeUndefined();
    expect(await goalsRepository.findCompletion(user.id, goal.id, completion.id)).toMatchObject({
      id: completion.id,
    });

    await goalsRepository.deleteCompletion(completion.id);

    expect(await goalsRepository.findCompletion(user.id, goal.id, completion.id)).toBeUndefined();
  });
});
