import { describe, expect, it } from "bun:test";
import { db } from "../../../src/modules/shared/database";
import { addDays, getCalendarWeek } from "../../../src/modules/shared/helpers/calendar";
import { createSignedInClient } from "../../setup/auth-session";
import { createCompletion } from "../../setup/factories";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("GET /api/week", () => {
  useTestDatabase();

  const currentWeek = () => getCalendarWeek("America/Sao_Paulo");

  it("should return an empty week for a new user", async () => {
    const { client } = await createSignedInClient();

    const response = await client.get("/api/week");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      ...currentWeek(),
      summary: { completed: 0, total: 0, percentage: 0, isClosed: false },
      goals: [],
      history: [],
    });
  });

  it("should return the goals progress and the history of the week", async () => {
    const { client } = await createSignedInClient();
    const meditate = (await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 }))
      .body.goal;
    await client.post("/api/goals", { title: "Nadar", weeklyFrequency: 2 });
    await client.post(`/api/goals/${meditate.id}/completions`);

    const response = await client.get("/api/week");

    expect(response.body.summary).toEqual({
      completed: 1,
      total: 7,
      percentage: 14,
      isClosed: false,
    });
    expect(response.body.goals).toHaveLength(2);
    expect(response.body.history).toEqual([
      expect.objectContaining({
        goalId: meditate.id,
        goalTitle: "Meditar",
        completedOn: currentWeek().today,
      }),
    ]);
  });

  it("should not include completions from previous weeks", async () => {
    const { client } = await createSignedInClient();
    const goalId = (await client.post("/api/goals", { title: "Meditar", weeklyFrequency: 5 })).body
      .goal.id;
    const goal = await db.query.goals.findFirst({ where: (goals, { eq }) => eq(goals.id, goalId) });
    await createCompletion(goal!, addDays(currentWeek().weekStart, -1));

    const response = await client.get("/api/week");

    expect(response.body.history).toEqual([]);
    expect(response.body.goals[0].completedCount).toBe(0);
  });

  it("should not show data from other users", async () => {
    const { client } = await createSignedInClient();
    const { client: otherClient } = await createSignedInClient();
    const goalId = (await otherClient.post("/api/goals", { title: "Ler", weeklyFrequency: 3 })).body
      .goal.id;
    await otherClient.post(`/api/goals/${goalId}/completions`);

    const response = await client.get("/api/week");

    expect(response.body.goals).toEqual([]);
    expect(response.body.history).toEqual([]);
  });

  it("should require a session", async () => {
    const response = await new TestClient().get("/api/week");

    expect(response.status).toBe(401);
  });
});
