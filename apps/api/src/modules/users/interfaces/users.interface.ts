import type { User } from "../../shared/database/schema";

export interface UsersRepositoryInterface {
  findById(userId: string): Promise<User | undefined>;
}
