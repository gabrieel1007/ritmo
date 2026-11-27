import type { User } from "../../src/modules/shared/database/schema";
import type { UsersRepositoryInterface } from "../../src/modules/users/interfaces/users.interface";

export class InMemoryUsersRepository implements UsersRepositoryInterface {
  users: User[] = [];

  seedUser(overrides: Partial<User> = {}) {
    const now = new Date();
    const user: User = {
      id: Bun.randomUUIDv7(),
      name: "Mariana Albuquerque",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };

    this.users.push(user);
    return user;
  }

  async findById(userId: string) {
    return this.users.find((user) => user.id === userId);
  }
}
