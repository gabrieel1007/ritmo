import { TestClient } from "./test-client";

export const DEFAULT_PASSWORD = "12345678";

export const createSignedInClient = async (
  overrides: { name?: string; email?: string; timezone?: string } = {},
) => {
  const client = new TestClient(overrides.timezone);
  const email = overrides.email ?? `user-${Bun.randomUUIDv7().slice(-12)}@ritmo.dev`;

  const response = await client.post("/api/auth/sign-up", {
    name: overrides.name ?? "Mariana Albuquerque",
    email,
    password: DEFAULT_PASSWORD,
  });

  if (response.status !== 201) {
    throw new Error(`Sign up failed with status ${response.status}`);
  }

  return { client, user: response.body.user as { id: string; email: string } };
};
