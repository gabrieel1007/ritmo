import { env, isProduction } from "../../../env";
import type { User } from "../../shared/database/schema";
import { AppError } from "../../shared/errors/app-error";
import type { IMailerAdapter } from "../../shared/nodemailer/interfaces/mailer.interface";
import type { IAuthRepository } from "../interfaces/auth.interface";
import { buildPasswordResetEmail } from "../templates/recovery-password.template";

export const SESSION_COOKIE = "ritmo_session";

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export const sessionCookieOptions = (expires: Date) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/",
  expires,
});

export const resetTokenExpired = () =>
  new AppError("RESET_TOKEN_EXPIRED", 410, "This reset link has expired");

export const tooManyAttempts = (message: string, retryAt: Date) =>
  new AppError("TOO_MANY_ATTEMPTS", 429, message, { retryAt: retryAt.toISOString() });

export class AuthSharedService {
  private readonly timingSafetyHash = Bun.password.hash("timing-safety-password", {
    algorithm: "argon2id",
  });

  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly mailerAdapter: IMailerAdapter,
  ) {}

  checkEmailDelivery() {
    return this.mailerAdapter.verify();
  }

  async sendRecoveryEmail(user: Pick<User, "email" | "name">, token: string) {
    const url = new URL("/nova-senha", env.WEB_URL);
    url.searchParams.set("token", token);

    await this.mailerAdapter.send(
      buildPasswordResetEmail({ to: user.email, name: user.name, url: url.toString() }),
    );
  }

  normalizeEmail(email: string) {
    return email.trim().toLowerCase();
  }

  hashPassword(password: string) {
    return Bun.password.hash(password, { algorithm: "argon2id" });
  }

  async verifyPassword(password: string, passwordHash: string | undefined) {
    if (!passwordHash) {
      await Bun.password.verify(password, await this.timingSafetyHash);
      return false;
    }

    return Bun.password.verify(password, passwordHash);
  }

  generateToken() {
    return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
  }

  hashToken(token: string) {
    return new Bun.CryptoHasher("sha256").update(token).digest("hex");
  }

  async findValidResetTokenOrFail(token: string) {
    const result = await this.authRepository.findValidResetToken(this.hashToken(token));
    if (!result) throw resetTokenExpired();
    return result;
  }

  async createSession(userId: string) {
    const token = this.generateToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await this.authRepository.createSession({
      userId,
      tokenHash: this.hashToken(token),
      expiresAt,
    });

    return { token, expiresAt };
  }

  async findActiveSession(token: string) {
    const tokenHash = this.hashToken(token);
    const active = await this.authRepository.findActiveSession(tokenHash);

    if (!active) await this.authRepository.deleteSessionByTokenHash(tokenHash);

    return active;
  }

  async syncTimezone(user: User, timezone: string | undefined) {
    if (!timezone || timezone === user.timezone) return user;
    return this.authRepository.updateUserTimezone(user.id, timezone);
  }
}
