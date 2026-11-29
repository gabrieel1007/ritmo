import { describe, expect, it } from "bun:test";
import { goalTitleTakenMessage } from "../../src/lib/goal-messages";

describe("goalTitleTakenMessage", () => {
  it("should name the goal that already exists", () => {
    const message = goalTitleTakenMessage("Meditar");

    expect(message).toBe('Você já tem a meta "Meditar". Use outro nome.');
  });
});
