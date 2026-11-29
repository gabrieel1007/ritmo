import { describe, expect, it } from "bun:test";
import { toGoalsList } from "../../../../src/features/goals/lib/to-goals-list";
import { buildGoal } from "../../../setup/week-fixture";

describe("toGoalsList", () => {
  it("should count the goals and sum the weekly frequencies", () => {
    const goals = [
      buildGoal({ id: "a", weeklyFrequency: 5 }),
      buildGoal({ id: "b", weeklyFrequency: 2 }),
    ];

    expect(toGoalsList(goals)).toEqual({
      summary: { goalsCount: 2, totalWeeklyFrequency: 7 },
      goals,
    });
  });

  it("should return an empty summary without goals", () => {
    expect(toGoalsList([]).summary).toEqual({ goalsCount: 0, totalWeeklyFrequency: 0 });
  });
});
