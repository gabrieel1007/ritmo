import type {
  Email,
  IMailerAdapter,
} from "../../src/modules/shared/nodemailer/interfaces/mailer.interface";

export class InMemoryMailerAdapter implements IMailerAdapter {
  readonly sentEmails: Email[] = [];

  async send(email: Email) {
    this.sentEmails.push(email);
  }

  lastResetToken() {
    return this.sentEmails.at(-1)?.text.match(/nova-senha\?token=([\w-]+)/)?.[1];
  }
}
