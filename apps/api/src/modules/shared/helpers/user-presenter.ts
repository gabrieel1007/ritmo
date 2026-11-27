import type { User } from "../database/schema";
import type { UserResponse } from "../interfaces/responses.interface";

export const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words.at(0)?.at(0) ?? "";
  const last = words.length > 1 ? (words.at(-1)?.at(0) ?? "") : "";
  return `${first}${last}`.toUpperCase();
};

export const presentUser = (user: User): UserResponse => ({
  id: user.id,
  name: user.name,
  email: user.email,
  initials: getInitials(user.name),
  timezone: user.timezone,
});
