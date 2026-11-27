import { describe, expect, it } from "bun:test";
import {
  addDays,
  getCalendarWeek,
  getLocalDate,
  isWithinWeek,
  parseTimezone,
} from "../../../src/modules/shared/helpers/calendar";
import { previousWeekDay, testWeek } from "../../setup/calendar-fixture";

describe("calendar helpers", () => {
  it("should build the week from Sunday to Saturday", () => {
    const week = getCalendarWeek("America/Sao_Paulo", new Date("2026-11-26T15:00:00Z"));

    expect(week).toEqual(testWeek);
  });

  it("should use the user timezone to decide which day it is", () => {
    const saturdayNightInBrazil = new Date("2026-11-29T01:30:00Z");

    expect(getLocalDate("America/Sao_Paulo", saturdayNightInBrazil)).toBe("2026-11-28");
    expect(getLocalDate("UTC", saturdayNightInBrazil)).toBe("2026-11-29");
    expect(getCalendarWeek("America/Sao_Paulo", saturdayNightInBrazil).weekStart).toBe(
      "2026-11-22",
    );
    expect(getCalendarWeek("UTC", saturdayNightInBrazil).weekStart).toBe("2026-11-29");
  });

  it("should start a new week on Sunday", () => {
    const week = getCalendarWeek("America/Sao_Paulo", new Date("2026-11-29T15:00:00Z"));

    expect(week.today).toBe("2026-11-29");
    expect(week.weekStart).toBe("2026-11-29");
    expect(week.weekEnd).toBe("2026-12-05");
  });

  it("should add days across months", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  it("should tell whether a day belongs to the week", () => {
    expect(isWithinWeek(testWeek.weekStart, testWeek)).toBeTrue();
    expect(isWithinWeek(testWeek.weekEnd, testWeek)).toBeTrue();
    expect(isWithinWeek(previousWeekDay, testWeek)).toBeFalse();
    expect(isWithinWeek(testWeek.nextWeekStart, testWeek)).toBeFalse();
  });

  it("should accept only valid IANA timezones", () => {
    expect(parseTimezone("America/Sao_Paulo")).toBe("America/Sao_Paulo");
    expect(parseTimezone("Mars/Base")).toBeUndefined();
    expect(parseTimezone(undefined)).toBeUndefined();
    expect(parseTimezone("")).toBeUndefined();
  });
});
