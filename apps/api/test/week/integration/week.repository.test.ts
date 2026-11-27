import { beforeEach, describe, expect, it } from "bun:test";
import { db } from "../../../src/modules/shared/database";
import type { User } from "../../../src/modules/shared/database/schema";
import { WeekRepository } from "../../../src/modules/week/repositories/week.repository";
import { previousWeekDay, testWeek, yesterday } from "../../setup/calendar-fixture";
import { createCompletion, createGoal, createUser } from "../../setup/factories";
import { useTestDatabase } from "../../setup/test-database";

describe("WeekRepository", () => {
  useTestDatabase();

  const weekRepository = new WeekRepository(db);
  let user: User;

  beforeEach(async () => {
    user = await createUser();
  });

  it("should list the week history from the most recent completion", async () => {
    const meditate = await createGoal(user.id, { title: "Meditar" });
    const swim = await createGoal(user.id, { title: "Nadar" });
    await createCompletion(meditate, yesterday, new Date(`${yesterday}T10:00:00Z`));
    await createCompletion(swim, testWeek.today, new Date(`${testWeek.today}T09:00:00Z`));
    await createCompletion(meditate, testWeek.today, new Date(`${testWeek.today}T20:00:00Z`));

    const history = await weekRepository.findHistory(user.id, testWeek);

    expect(history.map((item) => [item.goalTitle, item.completedOn])).toEqual([
      ["Meditar", testWeek.today],
      ["Nadar", testWeek.today],
      ["Meditar", yesterday],
    ]);
  });

  it("should leave out previous weeks and other users", async () => {
    const goal = await createGoal(user.id);
    await createCompletion(goal, previousWeekDay);
    const otherGoal = await createGoal((await createUser()).id);
    await createCompletion(otherGoal, testWeek.today);

    expect(await weekRepository.findHistory(user.id, testWeek)).toEqual([]);
  });

  it("should return the goals progress for the week", async () => {
    const goal = await createGoal(user.id, { title: "Meditar", weeklyFrequency: 1 });
    await createCompletion(goal, testWeek.today);

    const progress = await weekRepository.findGoalsProgress(user.id, testWeek);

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
});
