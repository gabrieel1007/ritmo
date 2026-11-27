import { env } from "../../../env";
import { AppError } from "../../shared/errors/app-error";
import { sendEmail } from "../../shared/helpers/mailer";
import { RateLimiter } from "../../shared/helpers/rate-limiter";
import type { ForgotPasswordCommand } from "../commands/forgot-password.command";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export class ForgotPasswordHandler {
  private readonly resendCooldown = new RateLimiter(1, RESEND_COOLDOWN_MS);

  constructor(
    private readonly authRepository: AuthRepositoryInterface,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(command: ForgotPasswordCommand) {
    const email = this.authSharedService.normalizeEmail(command.email);
    const attempt = this.resendCooldown.hit(email);
    const resendAvailableAt = attempt.resetAt.toISOString();

    if (!attempt.allowed) {
      throw new AppError(
        "RESEND_COOLDOWN",
        429,
        "Wait before requesting another link",
        { resendAvailableAt },
      );
    }

    const user = await this.authRepository.findUserByEmail(email);

    if (user) {
      const token = this.authSharedService.generateToken();

      await this.authRepository.replaceResetToken({
        userId: user.id,
        tokenHash: this.authSharedService.hashToken(token),
        expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      });

      const url = new URL("/reset-password", env.WEB_URL);
      url.searchParams.set("token", token);

      await sendEmail({
        to: user.email,
        subject: "Ritmo: crie uma nova senha",
        text: `Olá, ${user.name}! Use este link para criar uma nova senha (vale por 1 hora): ${url}`,
      });
    }

    return { resendAvailableAt };
  }
}
