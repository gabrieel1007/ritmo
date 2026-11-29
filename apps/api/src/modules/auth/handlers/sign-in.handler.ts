import { AppError } from "../../shared/errors/app-error";
import { presentUser } from "../../users/helpers/user-presenter";
import type { SignInCommand } from "../commands/sign-in.command";
import { RateLimiter } from "../helpers/rate-limiter";
import type { IAuthRepository } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const SIGN_IN_ATTEMPTS = 5;
const SIGN_IN_WINDOW_MS = 15 * 60 * 1000;

const invalidCredentials = () =>
  new AppError("INVALID_CREDENTIALS", 401, "Invalid email or password");

export class SignInHandler {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly authSharedService: AuthSharedService,
    private readonly signInLimiter = new RateLimiter(SIGN_IN_ATTEMPTS, SIGN_IN_WINDOW_MS),
  ) {}

  async execute(command: SignInCommand) {
    const email = this.authSharedService.normalizeEmail(command.email);
    const limiterKey = `${command.clientIp}:${email}`;
    const attempt = this.signInLimiter.hit(limiterKey);

    if (!attempt.allowed) {
      throw new AppError("TOO_MANY_ATTEMPTS", 429, "Too many sign-in attempts", {
        retryAt: attempt.resetAt.toISOString(),
      });
    }

    const result = await this.signIn(email, command);
    this.signInLimiter.reset(limiterKey);

    return result;
  }

  private async signIn(email: string, command: SignInCommand) {
    const found = await this.authRepository.findUserByEmail(email);

    if (!found) {
      await this.authSharedService.verifyPassword(command.password, undefined);
      throw invalidCredentials();
    }

    const { accounts, ...user } = found;
    const passwordAccount = accounts.find((account) => account.provider === "password");

    if (!passwordAccount?.passwordHash) {
      throw new AppError("GOOGLE_ONLY_ACCOUNT", 409, "This account was created with Google");
    }

    const isValid = await this.authSharedService.verifyPassword(
      command.password,
      passwordAccount.passwordHash,
    );

    if (!isValid) throw invalidCredentials();

    const signedInUser = await this.authSharedService.syncTimezone(user, command.timezone);
    const session = await this.authSharedService.createSession(user.id);

    return { user: presentUser(signedInUser), session };
  }
}
