import type { SignOutCommand } from "../commands/sign-out.command";
import type { AuthRepositoryInterface } from "../interfaces/auth.interface";

export class SignOutHandler {
  constructor(private readonly authRepository: AuthRepositoryInterface) {}

  execute(command: SignOutCommand) {
    return this.authRepository.deleteSession(command.sessionId);
  }
}
