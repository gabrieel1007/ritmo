import { describe, expect, it } from "bun:test";
import { createSignedInClient } from "../../setup/auth-session";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("GET /api/goals", () => {
  useTestDatabase();

  it("should list only the signed-in user goals with the totals", async () => {
    const { client } = await createSignedInClient();
    const { client: otherClient } = await createSignedInClient();
    await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 });
    await client.post("/api/goals", { title: "Nadar", weeklyFrequency: 2 });
    await otherClient.post("/api/goals", { title: "Ler", weeklyFrequency: 7 });

    const response = await client.get("/api/goals");

    expect(response.status).toBe(200);
    expect(response.body.summary).toEqual({ goalsCount: 2, totalWeeklyFrequency: 7 });
    expect(response.body.goals.map((goal: { title: string }) => goal.title)).toEqual([
      "Meditar",
      "Nadar",
    ]);
  });

  it("should require a session", async () => {
    const response = await new TestClient().get("/api/goals");

    expect(response.status).toBe(401);
  });
});
