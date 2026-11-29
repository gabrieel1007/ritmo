import { describe, expect, it } from "bun:test";
import { TestClient } from "../../setup/test-client";
import { useTestDatabase } from "../../setup/test-database";

describe("POST /api/auth/sign-out", () => {
  useTestDatabase();

  it("should end the session and clear the cookie", async () => {
    const client = new TestClient();
    await client.post("/api/auth/sign-up", {
      name: "Mariana",
      email: "sign-out@ritmo.dev",
      password: "12345678",
    });

    const response = await client.post("/api/auth/sign-out");

    expect(response.status).toBe(204);
    expect(client.isSignedIn).toBeFalse();
    expect((await client.get("/api/me")).status).toBe(401);
  });

  it("should require a session", async () => {
    const response = await new TestClient().post("/api/auth/sign-out");

    expect(response.status).toBe(401);
    expect(response.body.code).toBe("UNAUTHORIZED");
  });
});
