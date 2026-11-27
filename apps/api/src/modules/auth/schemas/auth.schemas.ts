import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email());

const newPassword = z.string().min(8).max(128);

export const signUpSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email,
  password: newPassword,
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1).max(128),
});

export const forgotPasswordSchema = z.object({ email });

export const resetTokenParamsSchema = z.object({ token: z.string().min(1) });

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: newPassword,
});

export type SignUpDto = z.infer<typeof signUpSchema>;
export type SignInDto = z.infer<typeof signInSchema>;
export type ResetPasswordDto = z.infer<typeof resetPasswordSchema>;
