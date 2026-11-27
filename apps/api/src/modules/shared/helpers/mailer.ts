type Email = {
  to: string;
  subject: string;
  text: string;
};

export const sendEmail = async ({ to, subject, text }: Email) => {
  console.info(`[mailer] to=${to} subject="${subject}"\n${text}`);
};
