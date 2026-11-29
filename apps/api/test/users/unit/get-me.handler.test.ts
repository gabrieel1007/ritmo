import { beforeEach, describe, expect, it } from "bun:test";
import { GetMeHandler } from "../../../src/modules/users/handlers/get-me.handler";
import { GetMeQuery } from "../../../src/modules/users/queries/get-me.query";
import { UsersSharedService } from "../../../src/modules/users/services/users-shared.service";
import { InMemoryUsersRepository } from "../../mocks/in-memory-users.repository";

describe("GetMeHandler", () => {
  let usersRepository: InMemoryUsersRepository;
  let handler: GetMeHandler;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    handler = new GetMeHandler(new UsersSharedService(usersRepository));
  });

  it("should return the signed-in user with initials", async () => {
    const user = usersRepository.seedUser({ name: "Mariana Albuquerque" });

    const result = await handler.execute(new GetMeQuery(user.id));

    expect(result.user).toEqual({
      id: user.id,
      name: "Mariana Albuquerque",
      email: user.email,
      initials: "MA",
      timezone: user.timezone,
    });
  });

  it("should fail when the user no longer exists", async () => {
    const promise = handler.execute(new GetMeQuery("missing-id"));

    await expect(promise).rejects.toMatchObject({ code: "USER_NOT_FOUND" });
  });
});
