import { describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "../../../src/modules/shared/database";
import { sessions } from "../../../src/modules/shared/database/schema";
import { createSignedInClient } from "../../setup/auth-session";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("GET /api/me", () => {
  useTestDatabase();

  it("should return the signed-in user", async () => {
    const { client, user } = await createSignedInClient({ name: "Mariana Albuquerque" });

    const response = await client.get("/api/me");

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({
      id: user.id,
      name: "Mariana Albuquerque",
      email: user.email,
      initials: "MA",
      timezone: "America/Sao_Paulo",
    });
  });

  it("should update the timezone sent in the X-Timezone header", async () => {
    const { client } = await createSignedInClient({ timezone: "Europe/Lisbon" });

    const response = await client.get("/api/me");

    expect(response.body.user.timezone).toBe("Europe/Lisbon");
  });

  it("should require a session", async () => {
    const response = await new TestClient().get("/api/me");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("UNAUTHORIZED");
  });

  it("should reject an expired session", async () => {
    const { client, user } = await createSignedInClient();
    await db
      .update(sessions)
      .set({ expiresAt: new Date(Date.now() - 1000) })
      .where(eq(sessions.userId, user.id));

    const response = await client.get("/api/me");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("SESSION_EXPIRED");
  });
});
