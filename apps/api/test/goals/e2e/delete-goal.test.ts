import { beforeEach, describe, expect, it } from "bun:test";
import { createSignedInClient } from "../../setup/auth-session";
import type { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("DELETE /api/goals/:goalId", () => {
  useTestDatabase();

  let client: TestClient;
  let goalId: string;

  beforeEach(async () => {
    ({ client } = await createSignedInClient());
    goalId = (await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 })).body.goal
      .id;
  });

  it("should delete the goal and remove its completions from the week", async () => {
    await client.post(`/api/goals/${goalId}/completions`);

    const response = await client.delete(`/api/goals/${goalId}`);
    const week = await client.get("/api/week");

    expect(response.status).toBe(204);
    expect(week.body.goals).toEqual([]);
    expect(week.body.history).toEqual([]);
  });

  it("should return 404 when the goal was already deleted", async () => {
    await client.delete(`/api/goals/${goalId}`);

    const response = await client.delete(`/api/goals/${goalId}`);

    expect(response.status).toBe(404);
    expect(response.body.code).toBe("GOAL_NOT_FOUND");
  });

  it("should not delete a goal from another user", async () => {
    const { client: otherClient } = await createSignedInClient();

    const response = await otherClient.delete(`/api/goals/${goalId}`);

    expect(response.status).toBe(404);
    expect((await client.get("/api/goals")).body.goals).toHaveLength(1);
  });
});
