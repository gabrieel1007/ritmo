import type { User } from "../../shared/database/schema";

export interface IUsersRepository {
  findById(userId: string): Promise<User | undefined>;
}
