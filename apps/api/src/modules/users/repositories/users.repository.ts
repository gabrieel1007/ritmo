import { eq } from "drizzle-orm";
import type { Database } from "../../shared/database";
import { users } from "../../shared/database/schema";
import type { IUsersRepository } from "../interfaces/users.interface";

export class UsersRepository implements IUsersRepository {
  constructor(private readonly database: Database) {}

  findById(userId: string) {
    return this.database.query.users.findFirst({
      where: eq(users.id, userId),
    });
  }
}
