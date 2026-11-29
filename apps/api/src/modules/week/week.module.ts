import { Elysia } from "elysia";
import { authGuard } from "../auth/auth.module";
import { GoalsRepository } from "../goals/repositories/goals.repository";
import { db } from "../shared/database";
import { getWeekController } from "./controllers/get-week.controller";
import { GetWeekHandler } from "./handlers/get-week.handler";
import { WeekRepository } from "./repositories/week.repository";
import { WeekSharedService } from "./services/week-shared.service";

const weekRepository = new WeekRepository(db);
const weekSharedService = new WeekSharedService(weekRepository, new GoalsRepository(db));

export const weekModule = new Elysia({ name: "week", prefix: "/week" }).use(
  getWeekController(new GetWeekHandler(weekSharedService), authGuard),
);
