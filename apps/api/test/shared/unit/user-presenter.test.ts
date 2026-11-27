import { describe, expect, it } from "bun:test";
import { getInitials, presentUser } from "../../../src/modules/shared/helpers/user-presenter";

describe("user presenter", () => {
  it.each([
    ["Mariana Albuquerque", "MA"],
    ["mariana de souza albuquerque", "MA"],
    ["Mariana", "M"],
    ["  Ana   Lima  ", "AL"],
  ])("should build the initials of %p as %p", (name, initials) => {
    expect(getInitials(name)).toBe(initials);
  });

  it("should expose only the public user fields", () => {
    const now = new Date();

    const response = presentUser({
      id: "user-id",
      name: "Mariana Albuquerque",
      email: "mariana@ritmo.dev",
      timezone: "America/Sao_Paulo",
      createdAt: now,
      updatedAt: now,
    });

    expect(response).toEqual({
      id: "user-id",
      name: "Mariana Albuquerque",
      email: "mariana@ritmo.dev",
      initials: "MA",
      timezone: "America/Sao_Paulo",
    });
  });
});
