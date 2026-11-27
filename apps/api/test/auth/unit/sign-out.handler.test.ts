import { beforeEach, describe, expect, it } from "bun:test";
import { SignOutCommand } from "../../../src/modules/auth/commands/sign-out.command";
import { SignOutHandler } from "../../../src/modules/auth/handlers/sign-out.handler";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";

describe("SignOutHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: SignOutHandler;

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository);
    handler = new SignOutHandler(authRepository);
  });

  it("should delete only the given session", async () => {
    await authSharedService.createSession("user-id");
    await authSharedService.createSession("user-id");
    const [current, other] = authRepository.sessions;

    await handler.execute(new SignOutCommand(current.id));

    expect(authRepository.sessions).toEqual([other]);
  });
});
