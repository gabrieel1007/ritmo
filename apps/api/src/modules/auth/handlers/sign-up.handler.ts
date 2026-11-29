import { AppError } from "../../shared/errors/app-error";
import { isUniqueViolation } from "../../shared/errors/database-error";
import { DEFAULT_TIMEZONE } from "../../shared/helpers/calendar";
import { presentUser } from "../../users/helpers/user-presenter";
import type { SignUpCommand } from "../commands/sign-up.command";
import { RateLimiter } from "../helpers/rate-limiter";
import type { IAuthRepository } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const SIGN_UPS_PER_IP = 10;
const SIGN_UP_WINDOW_MS = 60 * 60 * 1000;

export const createSignUpLimiter = () => new RateLimiter(SIGN_UPS_PER_IP, SIGN_UP_WINDOW_MS);

const emailTaken = () =>
  new AppError("EMAIL_TAKEN", 409, "An account with this email already exists");

export class SignUpHandler {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly authSharedService: AuthSharedService,
    private readonly signUpLimiter = createSignUpLimiter(),
  ) {}

  async execute(command: SignUpCommand) {
    const attempt = this.signUpLimiter.hit(command.clientIp);

    if (!attempt.allowed) {
      throw new AppError("TOO_MANY_ATTEMPTS", 429, "Too many accounts created", {
        retryAt: attempt.resetAt.toISOString(),
      });
    }

    const email = this.authSharedService.normalizeEmail(command.email);

    if (await this.authRepository.findUserByEmail(email)) throw emailTaken();

    const user = await this.authRepository
      .createPasswordUser({
        name: command.name.trim(),
        email,
        timezone: command.timezone ?? DEFAULT_TIMEZONE,
        passwordHash: await this.authSharedService.hashPassword(command.password),
      })
      .catch((error) => {
        if (isUniqueViolation(error, "users_email_unique")) throw emailTaken();
        throw error;
      });

    const session = await this.authSharedService.createSession(user.id);

    return { user: presentUser(user), session };
  }
}
