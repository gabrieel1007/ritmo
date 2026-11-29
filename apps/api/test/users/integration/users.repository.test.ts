import { describe, expect, it } from "bun:test";
import { db } from "../../../src/modules/shared/database";
import { UsersRepository } from "../../../src/modules/users/repositories/users.repository";
import { createUser } from "../../setup/factories";
import { useTestDatabase } from "../../setup/test-database";

describe("UsersRepository", () => {
  useTestDatabase();

  const usersRepository = new UsersRepository(db);

  it("should find a user by id", async () => {
    const user = await createUser({ name: "Mariana Albuquerque" });

    const found = await usersRepository.findById(user.id);

    expect(found).toMatchObject({ id: user.id, name: "Mariana Albuquerque", email: user.email });
  });

  it("should return undefined for an unknown id", async () => {
    expect(await usersRepository.findById(Bun.randomUUIDv7())).toBeUndefined();
  });
});
