export class GoogleCallbackCommand {
  constructor(
    readonly code: string,
    readonly state: string,
    readonly expectedState: string,
    readonly codeVerifier: string,
    readonly nonce: string,
    readonly timezone: string | undefined,
  ) {}
}
