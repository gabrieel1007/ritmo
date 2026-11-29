import { describe, expect, it } from "bun:test";
import { summarizeGoals } from "../../src/lib/week-cache";
import { buildGoal } from "../setup/week-fixture";

describe("summarizeGoals", () => {
  it("should sum the completions and round the percentage", () => {
    const goals = [
      buildGoal({ id: "a", weeklyFrequency: 16, completedCount: 10 }),
      buildGoal({ id: "b", weeklyFrequency: 16, completedCount: 9 }),
    ];

    expect(summarizeGoals(goals)).toEqual({
      completed: 19,
      total: 32,
      percentage: 59,
      isClosed: false,
    });
  });

  it("should count at most the frequency of each goal", () => {
    const goals = [
      buildGoal({ id: "a", weeklyFrequency: 2, completedCount: 3 }),
      buildGoal({ id: "b", weeklyFrequency: 4, completedCount: 1 }),
    ];

    expect(summarizeGoals(goals)).toMatchObject({ completed: 3, total: 6, percentage: 50 });
  });

  it("should return zero for a week without goals", () => {
    expect(summarizeGoals([])).toEqual({
      completed: 0,
      total: 0,
      percentage: 0,
      isClosed: false,
    });
  });

  it("should close the week when every goal is completed", () => {
    const goals = [
      buildGoal({ id: "a", weeklyFrequency: 3, completedCount: 3 }),
      buildGoal({ id: "b", weeklyFrequency: 1, completedCount: 1 }),
    ];

    expect(summarizeGoals(goals)).toMatchObject({ percentage: 100, isClosed: true });
  });
});
