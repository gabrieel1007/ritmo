import type {
  Email,
  IMailerAdapter,
} from "../../src/modules/shared/nodemailer/interfaces/mailer.interface";

export class InMemoryMailerAdapter implements IMailerAdapter {
  readonly sentEmails: Email[] = [];
  isFailing = false;

  async send(email: Email) {
    this.failIfDown();
    this.sentEmails.push(email);
  }

  async verify() {
    this.failIfDown();
  }

  private failIfDown() {
    if (this.isFailing) throw new Error("SMTP unavailable");
  }

  lastResetToken() {
    return this.sentEmails.at(-1)?.text.match(/nova-senha\?token=([\w-]+)/)?.[1];
  }
}
