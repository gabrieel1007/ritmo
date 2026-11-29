import { Elysia } from "elysia";
import { authGuard } from "../auth/auth.module";
import { db } from "../shared/database";
import { getMeController } from "./controllers/get-me.controller";
import { GetMeHandler } from "./handlers/get-me.handler";
import { UsersRepository } from "./repositories/users.repository";
import { UsersSharedService } from "./services/users-shared.service";

const usersRepository = new UsersRepository(db);
const usersSharedService = new UsersSharedService(usersRepository);

export const usersModule = new Elysia({ name: "users", prefix: "/me" }).use(
  getMeController(new GetMeHandler(usersSharedService), authGuard),
);
