import { AppError } from "../../shared/errors/app-error";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";
import type { ValidateResetTokenQuery } from "../queries/validate-reset-token.query";
import type { AuthSharedService } from "../services/auth-shared.service";

export class ValidateResetTokenHandler {
  constructor(
    private readonly authRepository: AuthRepositoryInterface,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(query: ValidateResetTokenQuery) {
    const result = await this.authRepository.findValidResetToken(
      this.authSharedService.hashToken(query.token),
    );

    if (!result) {
      throw new AppError("RESET_TOKEN_EXPIRED", 410, "This reset link has expired");
    }

    return { email: result.user.email };
  }
}
