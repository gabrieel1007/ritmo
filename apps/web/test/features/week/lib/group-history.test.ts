import { describe, expect, it } from "bun:test";
import { groupHistory } from "../../../../src/features/week/lib/group-history";
import { buildHistoryItem } from "../../../setup/week-fixture";

describe("groupHistory", () => {
  it("should group the completions by day, newest day first", () => {
    const history = [
      buildHistoryItem({ id: "tuesday", completedOn: "2026-11-24" }),
      buildHistoryItem({ id: "thursday", completedOn: "2026-11-26" }),
    ];

    expect(groupHistory(history).map((group) => group.day)).toEqual(["2026-11-26", "2026-11-24"]);
  });

  it("should order the completions of a day from the latest time", () => {
    const history = [
      buildHistoryItem({
        id: "morning",
        completedOn: "2026-11-26",
        completedAt: new Date("2026-11-26T11:00:00Z"),
      }),
      buildHistoryItem({
        id: "night",
        completedOn: "2026-11-26",
        completedAt: new Date("2026-11-26T23:00:00Z"),
      }),
    ];

    const [today] = groupHistory(history);

    expect(today?.items.map((item) => item.id)).toEqual(["night", "morning"]);
  });

  it("should return no groups for an empty history", () => {
    expect(groupHistory([])).toEqual([]);
  });
});
