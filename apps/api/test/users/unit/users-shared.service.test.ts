import { beforeEach, describe, expect, it } from "bun:test";
import { UsersSharedService } from "../../../src/modules/users/services/users-shared.service";
import { InMemoryUsersRepository } from "../../mocks/in-memory-users.repository";

describe("UsersSharedService", () => {
  let usersRepository: InMemoryUsersRepository;
  let usersSharedService: UsersSharedService;

  beforeEach(() => {
    usersRepository = new InMemoryUsersRepository();
    usersSharedService = new UsersSharedService(usersRepository);
  });

  it("should return the user when it exists", async () => {
    const user = usersRepository.seedUser();

    expect(await usersSharedService.findUserOrFail(user.id)).toEqual(user);
  });

  it("should fail when the user does not exist", async () => {
    const promise = usersSharedService.findUserOrFail("missing-id");

    await expect(promise).rejects.toMatchObject({ code: "USER_NOT_FOUND", status: 404 });
  });
});
