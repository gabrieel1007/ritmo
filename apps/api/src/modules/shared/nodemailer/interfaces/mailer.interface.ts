export interface Email {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface IMailerAdapter {
  send(email: Email): Promise<void>;
  verify(): Promise<void>;
}
