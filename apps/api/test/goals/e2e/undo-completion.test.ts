import { beforeEach, describe, expect, it } from "bun:test";
import { db } from "../../../src/modules/shared/database";
import { addDays, getCalendarWeek } from "../../../src/modules/shared/helpers/calendar";
import { createSignedInClient } from "../../setup/auth-session";
import { createCompletion } from "../../setup/factories";
import type { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("DELETE /api/goals/:goalId/completions/:completionId", () => {
  useTestDatabase();

  let client: TestClient;
  let goalId: string;

  beforeEach(async () => {
    ({ client } = await createSignedInClient());
    goalId = (await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 })).body.goal
      .id;
  });

  const completeGoal = async () =>
    (await client.post(`/api/goals/${goalId}/completions`)).body.completion.id as string;

  it("should undo the completion and allow marking again today", async () => {
    const completionId = await completeGoal();

    const response = await client.delete(`/api/goals/${goalId}/completions/${completionId}`);
    const markAgain = await client.post(`/api/goals/${goalId}/completions`);

    expect(response.status).toBe(200);
    expect(response.body.goal).toMatchObject({ completedCount: 0, doneToday: false });
    expect(markAgain.status).toBe(201);
  });

  it("should not undo a completion from a previous week", async () => {
    const goal = await db.query.goals.findFirst({ where: (goals, { eq }) => eq(goals.id, goalId) });
    const lastWeek = addDays(getCalendarWeek("America/Sao_Paulo").weekStart, -1);
    const completion = await createCompletion(goal!, lastWeek);

    const response = await client.delete(`/api/goals/${goalId}/completions/${completion.id}`);

    expect(response.status).toBe(422);
    expect(response.body.code).toBe("COMPLETION_NOT_IN_CURRENT_WEEK");
  });

  it("should return 404 when the completion was already undone", async () => {
    const completionId = await completeGoal();
    await client.delete(`/api/goals/${goalId}/completions/${completionId}`);

    const response = await client.delete(`/api/goals/${goalId}/completions/${completionId}`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe("COMPLETION_NOT_FOUND");
  });

  it("should not undo a completion from another user", async () => {
    const completionId = await completeGoal();
    const { client: otherClient } = await createSignedInClient();

    const response = await otherClient.delete(`/api/goals/${goalId}/completions/${completionId}`);

    expect(response.status).toBe(404);
  });
});
