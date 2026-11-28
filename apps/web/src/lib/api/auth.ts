import type {
  ForgotPasswordDto,
  ForgotPasswordResponse,
  ResetPasswordDto,
  SignInDto,
  SignUpDto,
  UserPayload,
  ValidateResetTokenResponse,
} from "@ritmo/schemas";
import { apiRequest } from "./client";

export const signIn = (input: SignInDto) =>
  apiRequest<UserPayload>("/auth/sign-in", { method: "POST", body: input });

export const signUp = (input: SignUpDto) =>
  apiRequest<UserPayload>("/auth/sign-up", { method: "POST", body: input });

export const forgotPassword = (input: ForgotPasswordDto) =>
  apiRequest<ForgotPasswordResponse>("/auth/password/forgot", { method: "POST", body: input });

export const signOut = () => apiRequest<void>("/auth/sign-out", { method: "POST" });

export const validateResetToken = (token: string) =>
  apiRequest<ValidateResetTokenResponse>(`/auth/password/reset/${encodeURIComponent(token)}`);

export const resetPassword = (input: ResetPasswordDto) =>
  apiRequest<void>("/auth/password/reset", { method: "POST", body: input });
