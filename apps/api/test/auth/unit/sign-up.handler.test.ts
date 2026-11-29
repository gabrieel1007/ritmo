import { beforeEach, describe, expect, it } from "bun:test";
import { SignUpCommand } from "../../../src/modules/auth/commands/sign-up.command";
import { SignUpHandler } from "../../../src/modules/auth/handlers/sign-up.handler";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";
import { InMemoryMailerAdapter } from "../../mocks/in-memory-mailer.adapter";

describe("SignUpHandler", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;
  let handler: SignUpHandler;

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository, new InMemoryMailerAdapter());
    handler = new SignUpHandler(authRepository, authSharedService);
  });

  it("should create the user with a password account and a session", async () => {
    const command = new SignUpCommand(
      " Mariana Albuquerque ",
      "Mariana@Ritmo.dev",
      "12345678",
      "Europe/Lisbon",
    );

    const { user, session } = await handler.execute(command);

    expect(user).toMatchObject({
      name: "Mariana Albuquerque",
      email: "mariana@ritmo.dev",
      timezone: "Europe/Lisbon",
    });
    expect(authRepository.accounts[0]).toMatchObject({ userId: user.id, provider: "password" });
    expect(authRepository.accounts[0].passwordHash).toStartWith("$argon2id$");
    expect(session.token).toBeString();
    expect(authRepository.sessions).toHaveLength(1);
  });

  it("should use the default timezone when none is sent", async () => {
    const { user } = await handler.execute(
      new SignUpCommand("Mariana", "mariana@ritmo.dev", "12345678", undefined),
    );

    expect(user.timezone).toBe("America/Sao_Paulo");
  });

  it("should reject an email that already has an account", async () => {
    await handler.execute(new SignUpCommand("Mariana", "mariana@ritmo.dev", "12345678", undefined));

    const promise = handler.execute(
      new SignUpCommand("Other", "MARIANA@ritmo.dev", "12345678", undefined),
    );

    await expect(promise).rejects.toMatchObject({ code: "EMAIL_TAKEN", status: 409 });
    expect(authRepository.users).toHaveLength(1);
  });
});
