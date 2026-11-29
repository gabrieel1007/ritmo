import { beforeEach, describe, expect, it } from "bun:test";
import { createSignedInClient } from "../../setup/auth-session";
import type { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("PATCH /api/goals/:goalId", () => {
  useTestDatabase();

  let client: TestClient;
  let goalId: string;

  beforeEach(async () => {
    ({ client } = await createSignedInClient());
    goalId = (await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 })).body.goal
      .id;
  });

  it("should update the title and frequency", async () => {
    const response = await client.patch(`/api/goals/${goalId}`, {
      title: "Meditar 10 minutos",
      weeklyFrequency: 3,
    });

    expect(response.status).toBe(200);
    expect(response.body.goal).toMatchObject({ title: "Meditar 10 minutos", weeklyFrequency: 3 });
    expect(response.body.summary.total).toBe(3);
  });

  it("should keep the week completions and close the goal when the frequency is reached", async () => {
    await client.post(`/api/goals/${goalId}/completions`);

    const response = await client.patch(`/api/goals/${goalId}`, { weeklyFrequency: 1 });

    expect(response.body.goal).toMatchObject({ completedCount: 1, isCompleted: true });
  });

  it("should reject a title used by another goal", async () => {
    await client.post("/api/goals", { title: "Nadar", weeklyFrequency: 2 });

    const response = await client.patch(`/api/goals/${goalId}`, { title: "nadar" });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("GOAL_TITLE_TAKEN");
  });

  it("should require at least one field", async () => {
    const response = await client.patch(`/api/goals/${goalId}`, {});

    expect(response.status).toBe(422);
  });

  it("should not update a goal from another user", async () => {
    const { client: otherClient } = await createSignedInClient();

    const response = await otherClient.patch(`/api/goals/${goalId}`, { title: "Ler" });

    expect(response.status).toBe(404);
    expect(response.body.code).toBe("GOAL_NOT_FOUND");
  });

  it("should reject an invalid id", async () => {
    const response = await client.patch("/api/goals/not-a-uuid", { title: "Ler" });

    expect(response.status).toBe(422);
  });
});
