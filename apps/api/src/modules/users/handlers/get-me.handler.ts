import { presentUser } from "../../shared/helpers/user-presenter";
import type { GetMeQuery } from "../queries/get-me.query";
import type { UsersSharedService } from "../services/users-shared.service";

export class GetMeHandler {
  constructor(private readonly usersSharedService: UsersSharedService) {}

  async execute(query: GetMeQuery) {
    const user = await this.usersSharedService.findUserOrFail(query.userId);
    return { user: presentUser(user) };
  }
}
