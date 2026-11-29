import type { Email } from "../../shared/nodemailer/interfaces/mailer.interface";

const colors = {
  bg: "#09090b",
  surface: "#0f0f12",
  border: "#27272a",
  text: "#f4f4f5",
  textMuted: "#a1a1aa",
  textPlaceholder: "#71717a",
  primary: "#a3e635",
  primaryText: "#bef264",
  onPrimary: "#09090b",
};

const fontStack = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

type PasswordResetEmailInput = {
  to: string;
  name: string;
  url: string;
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

const renderHtml = (name: string, url: string) => {
  const safeName = escapeHtml(firstName(name));
  const safeUrl = escapeHtml(url);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark" />
    <meta name="supported-color-schemes" content="dark" />
    <title>Crie uma nova senha</title>
  </head>
  <body style="margin:0;padding:0;background-color:${colors.bg};">
    <div style="display:none;max-height:0;overflow:hidden;">Use o link para criar uma nova senha. Ele vale por 1 hora.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${colors.bg};">
      <tr>
        <td align="center" style="padding:40px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:480px;">
            <tr>
              <td style="padding:0 0 24px 0;font-family:${fontStack};font-size:20px;font-weight:600;color:${colors.text};">
                <span style="color:${colors.primary};">&#9679;</span>&nbsp;ritmo
              </td>
            </tr>
            <tr>
              <td style="background-color:${colors.surface};border:1px solid ${colors.border};border-radius:16px;padding:32px;">
                <h1 style="margin:0 0 12px 0;font-family:${fontStack};font-size:24px;line-height:32px;font-weight:600;color:${colors.text};">Crie uma nova senha</h1>
                <p style="margin:0 0 24px 0;font-family:${fontStack};font-size:15px;line-height:24px;color:${colors.textMuted};">Olá, ${safeName}! Recebemos um pedido para trocar a senha da sua conta no Ritmo. Toque no botão abaixo para escolher uma nova.</p>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="border-radius:12px;background-color:${colors.primary};">
                      <a href="${safeUrl}" target="_blank" style="display:inline-block;padding:12px 20px;font-family:${fontStack};font-size:14px;font-weight:500;color:${colors.onPrimary};text-decoration:none;border-radius:12px;">Criar nova senha</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 0 0;font-family:${fontStack};font-size:13px;line-height:20px;color:${colors.textMuted};">O link vale por <strong style="color:${colors.text};font-weight:500;">1 hora</strong> e só pode ser usado uma vez.</p>
                <p style="margin:16px 0 0 0;font-family:${fontStack};font-size:13px;line-height:20px;color:${colors.textMuted};">Se o botão não funcionar, copie e cole este endereço no navegador:<br /><a href="${safeUrl}" target="_blank" style="color:${colors.primaryText};word-break:break-all;">${safeUrl}</a></p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 8px 0 8px;font-family:${fontStack};font-size:12px;line-height:18px;color:${colors.textPlaceholder};">Não pediu para trocar a senha? Pode ignorar este e-mail: sua senha continua a mesma.</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};

const renderText = (name: string, url: string) =>
  [
    `Olá, ${firstName(name)}!`,
    "",
    "Recebemos um pedido para trocar a senha da sua conta no Ritmo.",
    "Use este link para criar uma nova senha (vale por 1 hora e só pode ser usado uma vez):",
    url,
    "",
    "Não pediu para trocar a senha? Pode ignorar este e-mail: sua senha continua a mesma.",
  ].join("\n");

export const buildPasswordResetEmail = ({ to, name, url }: PasswordResetEmailInput): Email => ({
  to,
  subject: "Ritmo: crie uma nova senha",
  text: renderText(name, url),
  html: renderHtml(name, url),
});
