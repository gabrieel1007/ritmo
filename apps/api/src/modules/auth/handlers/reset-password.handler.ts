import type { ResetPasswordCommand } from "../commands/reset-password.command";
import type { IAuthRepository } from "../interfaces/auth.interface";
import { type AuthSharedService, resetTokenExpired } from "../services/auth-shared.service";

export class ResetPasswordHandler {
  constructor(
    private readonly authRepository: IAuthRepository,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(command: ResetPasswordCommand) {
    const { resetToken, user } = await this.authSharedService.findValidResetTokenOrFail(
      command.token,
    );

    const wasReset = await this.authRepository.resetPassword({
      resetTokenId: resetToken.id,
      userId: user.id,
      email: user.email,
      passwordHash: await this.authSharedService.hashPassword(command.password),
    });

    if (!wasReset) throw resetTokenExpired();
  }
}
