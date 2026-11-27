import { eq } from "drizzle-orm";
import type { Database } from "../../shared/database";
import { users } from "../../shared/database/schema";
import type { UsersRepositoryInterface } from "../interfaces/users.interface";

export class UsersRepository implements UsersRepositoryInterface {
  constructor(private readonly database: Database) {}

  findById(userId: string) {
    return this.database.query.users.findFirst({
      where: eq(users.id, userId),
    });
  }
}
