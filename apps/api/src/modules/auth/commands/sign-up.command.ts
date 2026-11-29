export class SignUpCommand {
  constructor(
    readonly name: string,
    readonly email: string,
    readonly password: string,
    readonly timezone: string | undefined,
    readonly clientIp: string,
  ) {}
}
