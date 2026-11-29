import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../../../../env";
import type { Email, IMailerAdapter } from "../interfaces/mailer.interface";

export class MailerAdapter implements IMailerAdapter {
  private transporter: Transporter | undefined;

  async send(email: Email) {
    if (!env.SMTP_HOST) {
      this.log(email);
      return;
    }

    await this.getTransporter().sendMail({ from: env.SMTP_FROM, ...email });
  }

  async verify() {
    if (!env.SMTP_HOST) return;

    await this.getTransporter().verify();
  }

  private getTransporter() {
    this.transporter ??= nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    });

    return this.transporter;
  }

  private log({ to, subject, text }: Email) {
    console.info(`[mailer] to=${to} subject="${subject}"\n${text}`);
  }
}
