import { z } from "zod";

export {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@ritmo/schemas";
export type {
  ForgotPasswordDto,
  ResetPasswordDto,
  SignInDto,
  SignUpDto,
} from "@ritmo/schemas";

export const resetTokenParamsSchema = z.object({ token: z.string().min(1) });
