import { AppError } from "../../shared/errors/app-error";
import type { ForgotPasswordCommand } from "../commands/forgot-password.command";
import { RateLimiter } from "../helpers/rate-limiter";
import type { IAuthRepository } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export class ForgotPasswordHandler {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly authSharedService: AuthSharedService,
    private readonly resendCooldown = new RateLimiter(1, RESEND_COOLDOWN_MS),
  ) {}

  async execute(command: ForgotPasswordCommand) {
    const email = this.authSharedService.normalizeEmail(command.email);
    const attempt = this.resendCooldown.hit(email);
    const resendAvailableAt = attempt.resetAt.toISOString();

    if (!attempt.allowed) {
      throw new AppError("RESEND_COOLDOWN", 429, "Wait before requesting another link", {
        resendAvailableAt,
      });
    }

    const user = await this.authRepository.findUserByEmail(email);

    if (!user) {
      await this.deliver(email, () => this.authSharedService.checkEmailDelivery());
      return { resendAvailableAt };
    }

    const token = this.authSharedService.generateToken();

    await this.authRepository.replaceResetToken({
      userId: user.id,
      tokenHash: this.authSharedService.hashToken(token),
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    });

    await this.deliver(email, () => this.authSharedService.sendRecoveryEmail(user, token));

    return { resendAvailableAt };
  }

  private async deliver(email: string, send: () => Promise<void>) {
    try {
      await send();
    } catch (error) {
      this.resendCooldown.reset(email);
      console.error("[mailer] failed to deliver the password reset email", error);
      throw new AppError("EMAIL_DELIVERY_FAILED", 503, "Could not send the email, try again later");
    }
  }
}
