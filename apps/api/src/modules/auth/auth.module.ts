import { Elysia } from "elysia";
import { db } from "../shared/database";
import { MailerAdapter } from "../shared/nodemailer/adapters/mailer.adapter";
import { GoogleOAuthClient } from "./adapters/google-oauth.adapter";
import { forgotPasswordController } from "./controllers/forgot-password.controller";
import { googleCallbackController } from "./controllers/google-callback.controller";
import { googleSignInController } from "./controllers/google-sign-in.controller";
import { resetPasswordController } from "./controllers/reset-password.controller";
import { signInController } from "./controllers/sign-in.controller";
import { signOutController } from "./controllers/sign-out.controller";
import { signUpController } from "./controllers/sign-up.controller";
import { validateResetTokenController } from "./controllers/validate-reset-token.controller";
import { createAuthGuard } from "./guards/auth.guard";
import { ForgotPasswordHandler } from "./handlers/forgot-password.handler";
import { GoogleCallbackHandler } from "./handlers/google-callback.handler";
import { ResetPasswordHandler } from "./handlers/reset-password.handler";
import { SignInHandler } from "./handlers/sign-in.handler";
import { SignOutHandler } from "./handlers/sign-out.handler";
import { createSignUpLimiter, SignUpHandler } from "./handlers/sign-up.handler";
import { StartGoogleSignInHandler } from "./handlers/start-google-sign-in.handler";
import { ValidateResetTokenHandler } from "./handlers/validate-reset-token.handler";
import { AuthRepository } from "./repositories/auth.repository";
import { AuthSharedService } from "./services/auth-shared.service";

const authRepository = new AuthRepository(db);
const authSharedService = new AuthSharedService(authRepository, new MailerAdapter());
const googleClient = new GoogleOAuthClient();

export const authGuard = createAuthGuard(authSharedService);

export const signUpLimiter = createSignUpLimiter();

export const authModule = new Elysia({ name: "auth", prefix: "/auth" })
  .use(signUpController(new SignUpHandler(authRepository, authSharedService, signUpLimiter)))
  .use(signInController(new SignInHandler(authRepository, authSharedService)))
  .use(signOutController(new SignOutHandler(authRepository), authGuard))
  .use(forgotPasswordController(new ForgotPasswordHandler(authRepository, authSharedService)))
  .use(validateResetTokenController(new ValidateResetTokenHandler(authSharedService)))
  .use(resetPasswordController(new ResetPasswordHandler(authRepository, authSharedService)))
  .use(googleSignInController(new StartGoogleSignInHandler(googleClient)))
  .use(
    googleCallbackController(
      new GoogleCallbackHandler(authRepository, authSharedService, googleClient),
    ),
  );
