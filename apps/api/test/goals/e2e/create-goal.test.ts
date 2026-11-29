import { describe, expect, it } from "bun:test";
import { createSignedInClient } from "../../setup/auth-session";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("POST /api/goals", () => {
  useTestDatabase();

  it("should create a goal and return the week summary", async () => {
    const { client } = await createSignedInClient();

    const response = await client.post("/api/goals", { title: "  Meditar ", weeklyFrequency: 5 });

    expect(response.status).toBe(201);
    expect(response.body.goal).toMatchObject({
      title: "Meditar",
      weeklyFrequency: 5,
      completedCount: 0,
      doneToday: false,
      isCompleted: false,
    });
    expect(response.body.goal.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
    expect(response.body.summary).toEqual({
      completed: 0,
      total: 5,
      percentage: 0,
      isClosed: false,
    });
  });

  it("should reject a title the user already has, ignoring case", async () => {
    const { client } = await createSignedInClient();
    await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 });

    const response = await client.post("/api/goals", { title: "MEDITAR", weeklyFrequency: 3 });

    expect(response.status).toBe(409);
    expect(response.body.code).toBe("GOAL_TITLE_TAKEN");
  });

  it("should allow the same title for different users", async () => {
    const { client } = await createSignedInClient();
    const { client: otherClient } = await createSignedInClient();
    await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 });

    const response = await otherClient.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 });

    expect(response.status).toBe(201);
  });

  it.each([
    ["an empty title", { title: "   ", weeklyFrequency: 3 }],
    ["a frequency below 1", { title: "Nadar", weeklyFrequency: 0 }],
    ["a frequency above 7", { title: "Nadar", weeklyFrequency: 8 }],
    ["a decimal frequency", { title: "Nadar", weeklyFrequency: 2.5 }],
  ])("should reject %s", async (_, body) => {
    const { client } = await createSignedInClient();

    const response = await client.post("/api/goals", body);

    expect(response.status).toBe(422);
    expect(response.body.code).toBe("VALIDATION_ERROR");
  });

  it("should require a session", async () => {
    const response = await new TestClient().post("/api/goals", {
      title: "Meditar",
      weeklyFrequency: 5,
    });

    expect(response.status).toBe(401);
  });
});
