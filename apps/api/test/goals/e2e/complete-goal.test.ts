import { beforeEach, describe, expect, it } from "bun:test";
import { getCalendarWeek } from "../../../src/modules/shared/helpers/calendar";
import { createSignedInClient } from "../../setup/auth-session";
import type { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("POST /api/goals/:goalId/completions", () => {
  useTestDatabase();

  let client: TestClient;

  beforeEach(async () => {
    ({ client } = await createSignedInClient());
  });

  const createGoal = async (weeklyFrequency: number) =>
    (await client.post("/api/goals", { title: `Goal ${weeklyFrequency}`, weeklyFrequency })).body
      .goal.id as string;

  it("should mark the goal as done today in the user timezone", async () => {
    const goalId = await createGoal(5);

    const response = await client.post(`/api/goals/${goalId}/completions`);

    expect(response.status).toBe(201);
    expect(response.body.completion).toMatchObject({
      goalId,
      completedOn: getCalendarWeek("America/Sao_Paulo").today,
    });
    expect(response.body.goal).toMatchObject({ completedCount: 1, doneToday: true });
    expect(response.body.summary).toMatchObject({ completed: 1, total: 5, percentage: 20 });
  });

  it("should allow marking only once per day", async () => {
    const goalId = await createGoal(5);
    await client.post(`/api/goals/${goalId}/completions`);

    const response = await client.post(`/api/goals/${goalId}/completions`);

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("ALREADY_DONE_TODAY");
  });

  it("should close the week when every goal is completed", async () => {
    const goalId = await createGoal(1);

    const response = await client.post(`/api/goals/${goalId}/completions`);

    expect(response.body.goal.isCompleted).toBeTrue();
    expect(response.body.summary).toEqual({
      completed: 1,
      total: 1,
      percentage: 100,
      isClosed: true,
    });
  });

  it("should not mark a goal from another user", async () => {
    const goalId = await createGoal(5);
    const { client: otherClient } = await createSignedInClient();

    const response = await otherClient.post(`/api/goals/${goalId}/completions`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe("GOAL_NOT_FOUND");
  });
});
