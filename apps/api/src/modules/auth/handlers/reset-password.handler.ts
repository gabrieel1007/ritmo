import { AppError } from "../../shared/errors/app-error";
import type { ResetPasswordCommand } from "../commands/reset-password.command";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const tokenExpired = () =>
  new AppError("RESET_TOKEN_EXPIRED", 410, "This reset link has expired");

export class ResetPasswordHandler {
  constructor(
    private readonly authRepository: AuthRepositoryInterface,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(command: ResetPasswordCommand) {
    const result = await this.authRepository.findValidResetToken(
      this.authSharedService.hashToken(command.token),
    );

    if (!result) throw tokenExpired();

    const wasReset = await this.authRepository.resetPassword({
      resetTokenId: result.resetToken.id,
      userId: result.user.id,
      email: result.user.email,
      passwordHash: await this.authSharedService.hashPassword(command.password),
    });

    if (!wasReset) throw tokenExpired();
  }
}
