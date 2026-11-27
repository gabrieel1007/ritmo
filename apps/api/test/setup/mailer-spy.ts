import { spyOn } from "bun:test";

export const spyOnMailer = () => {
  const spy = spyOn(console, "info").mockImplementation(() => {});

  const sentEmails = () =>
    spy.mock.calls
      .map(([line]) => String(line))
      .filter((line) => line.startsWith("[mailer]"));

  const lastResetToken = () => {
    const email = sentEmails().at(-1);
    return email?.match(/reset-password\?token=([\w-]+)/)?.[1];
  };

  return { spy, sentEmails, lastResetToken, restore: () => spy.mockRestore() };
};
