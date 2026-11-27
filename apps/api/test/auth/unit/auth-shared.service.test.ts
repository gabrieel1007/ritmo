import { beforeEach, describe, expect, it } from "bun:test";
import { AuthSharedService } from "../../../src/modules/auth/services/auth-shared.service";
import { InMemoryAuthRepository } from "../../mocks/in-memory-auth.repository";

describe("AuthSharedService", () => {
  let authRepository: InMemoryAuthRepository;
  let authSharedService: AuthSharedService;

  beforeEach(() => {
    authRepository = new InMemoryAuthRepository();
    authSharedService = new AuthSharedService(authRepository);
  });

  it("should normalize emails to trimmed lowercase", () => {
    expect(authSharedService.normalizeEmail("  Mariana@Ritmo.DEV ")).toBe(
      "mariana@ritmo.dev",
    );
  });

  it("should hash passwords with argon2id and verify them", async () => {
    const hash = await authSharedService.hashPassword("12345678");

    expect(hash).toStartWith("$argon2id$");
    expect(await authSharedService.verifyPassword("12345678", hash)).toBeTrue();
    expect(await authSharedService.verifyPassword("wrong-pass", hash)).toBeFalse();
  });

  it("should return false when there is no password hash", async () => {
    expect(await authSharedService.verifyPassword("12345678", undefined)).toBeFalse();
  });

  it("should generate unique tokens and hash them deterministically", () => {
    const token = authSharedService.generateToken();

    expect(token).not.toBe(authSharedService.generateToken());
    expect(authSharedService.hashToken(token)).toBe(authSharedService.hashToken(token));
    expect(authSharedService.hashToken(token)).toHaveLength(64);
  });

  it("should store only the token hash when creating a session", async () => {
    const { token, expiresAt } = await authSharedService.createSession("user-id");

    expect(authRepository.sessions).toHaveLength(1);
    expect(authRepository.sessions[0].tokenHash).toBe(authSharedService.hashToken(token));
    expect(authRepository.sessions[0].tokenHash).not.toBe(token);
    expect(expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it("should find an active session by its token", async () => {
    const user = await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });
    const { token } = await authSharedService.createSession(user.id);

    const active = await authSharedService.findActiveSession(token);

    expect(active?.user.id).toBe(user.id);
  });

  it("should return undefined for an unknown session token", async () => {
    expect(await authSharedService.findActiveSession("unknown")).toBeUndefined();
  });

  it("should update the timezone only when it changes", async () => {
    const user = await authRepository.createPasswordUser({
      name: "Mariana",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      passwordHash: "hash",
    });

    const same = await authSharedService.syncTimezone(user, "America/Sao_Paulo");
    const changed = await authSharedService.syncTimezone(user, "Europe/Lisbon");

    expect(same.timezone).toBe("America/Sao_Paulo");
    expect(changed.timezone).toBe("Europe/Lisbon");
  });
});
