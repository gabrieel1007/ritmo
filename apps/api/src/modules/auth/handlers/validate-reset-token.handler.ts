import type { ValidateResetTokenQuery } from "../queries/validate-reset-token.query";
import type { AuthSharedService } from "../services/auth-shared.service";

export class ValidateResetTokenHandler {
  constructor(private readonly authSharedService: AuthSharedService) {}

  async execute(query: ValidateResetTokenQuery) {
    const { user } = await this.authSharedService.findValidResetTokenOrFail(query.token);
    return { email: user.email };
  }
}
