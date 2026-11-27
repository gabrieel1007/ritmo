import { Elysia } from "elysia";
import { AppError } from "../../shared/errors/app-error";
import { getCalendarWeek, parseTimezone } from "../../shared/helpers/calendar";
import {
  type AuthSharedService,
  SESSION_COOKIE,
} from "../services/auth-shared.service";

export const createAuthGuard = (authSharedService: AuthSharedService) =>
  new Elysia({ name: "auth.guard" }).resolve(
    { as: "scoped" },
    async ({ cookie, headers }) => {
      const token = cookie[SESSION_COOKIE]?.value;

      if (typeof token !== "string" || token.length === 0) {
        throw new AppError("UNAUTHORIZED", 401, "Sign in to continue");
      }

      const active = await authSharedService.findActiveSession(token);

      if (!active) {
        cookie[SESSION_COOKIE]?.remove();
        throw new AppError("SESSION_EXPIRED", 401, "Session expired");
      }

      const user = await authSharedService.syncTimezone(
        active.user,
        parseTimezone(headers["x-timezone"]),
      );

      return {
        user,
        session: active.session,
        calendar: getCalendarWeek(user.timezone),
      };
    },
  );

export type AuthGuard = ReturnType<typeof createAuthGuard>;
