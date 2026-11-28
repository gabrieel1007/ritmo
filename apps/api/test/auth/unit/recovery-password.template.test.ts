import { describe, expect, it } from "bun:test";
import { buildPasswordResetEmail } from "../../../src/modules/auth/templates/recovery-password.template";

const url = "http://localhost:5173/nova-senha?token=abc-123";

describe("buildPasswordResetEmail", () => {
  it("builds the subject, recipient and link in both formats", () => {
    const email = buildPasswordResetEmail({ to: "ana@email.com", name: "Ana Souza", url });

    expect(email.to).toBe("ana@email.com");
    expect(email.subject).toBe("Ritmo: crie uma nova senha");
    expect(email.text).toContain("Olá, Ana!");
    expect(email.text).toContain(url);
    expect(email.html).toContain('href="http://localhost:5173/nova-senha?token=abc-123"');
    expect(email.html).toContain("Olá, Ana!");
  });

  it("escapes the user name in the html", () => {
    const email = buildPasswordResetEmail({
      to: "x@email.com",
      name: "<script>alert(1)</script>",
      url,
    });

    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
  });
});
