import { z } from "zod";

const email = z
  .string({ error: "Digite seu e-mail." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Digite um e-mail válido, como nome@email.com" }));

const newPassword = z
  .string({ error: "Digite uma senha." })
  .min(8, { error: "A senha precisa ter pelo menos 8 caracteres." })
  .max(128, { error: "Use no máximo 128 caracteres." });

export const signUpSchema = z.object({
  name: z
    .string({ error: "Diga como podemos te chamar." })
    .trim()
    .min(1, { error: "Diga como podemos te chamar." })
    .max(100, { error: "Use no máximo 100 caracteres." }),
  email,
  password: newPassword,
});

export const signInSchema = z.object({
  email,
  password: z
    .string({ error: "Digite sua senha." })
    .min(1, { error: "Digite sua senha." })
    .max(128, { error: "Use no máximo 128 caracteres." }),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().min(1, { error: "Esse link é inválido." }),
  password: newPassword,
});

export const resetPasswordFormSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string({ error: "Digite a senha de novo." }),
  })
  .refine((form) => form.password === form.confirmPassword, {
    error: "As senhas não são iguais.",
    path: ["confirmPassword"],
  });

export type SignUpDto = z.infer<typeof signUpSchema>;
export type SignInDto = z.infer<typeof signInSchema>;
export type ForgotPasswordDto = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
export type ResetPasswordFormDto = z.infer<typeof resetPasswordFormSchema>;
