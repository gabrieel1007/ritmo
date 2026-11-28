import { AppError } from "../../shared/errors/app-error";
import type { IUsersRepository } from "../interfaces/users.interface";

export class UsersSharedService {
  constructor(private readonly usersRepository: IUsersRepository) {}

  async findUserOrFail(userId: string) {
    const user = await this.usersRepository.findById(userId);
    if (!user) throw new AppError("USER_NOT_FOUND", 404, "User not found");
    return user;
  }
}
