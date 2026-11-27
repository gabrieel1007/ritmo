import { DEFAULT_TIMEZONE } from "../../shared/helpers/calendar";
import { AppError } from "../../shared/errors/app-error";
import { isUniqueViolation } from "../../shared/errors/database-error";
import type { SignUpCommand } from "../commands/sign-up.command";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";
import type { AuthSharedService } from "../services/auth-shared.service";

const emailTaken = () =>
  new AppError("EMAIL_TAKEN", 409, "An account with this email already exists");

export class SignUpHandler {
  constructor(
    private readonly authRepository: AuthRepositoryInterface,
    private readonly authSharedService: AuthSharedService,
  ) {}

  async execute(command: SignUpCommand) {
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

    return { user, session };
  }
}
