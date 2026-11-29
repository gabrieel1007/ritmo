import { describe, expect, it } from "bun:test";
import {
  formatDayHeading,
  formatNextWeekStart,
  formatTime,
  formatWeekRange,
} from "../../src/lib/dates";

describe("formatWeekRange", () => {
  it("should show a week inside one month as a single range", () => {
    expect(formatWeekRange("2026-11-22", "2026-11-28")).toBe("22 a 28 de novembro");
  });

  it("should name both months when the week crosses them", () => {
    expect(formatWeekRange("2026-11-29", "2026-12-05")).toBe("29 de novembro a 5 de dezembro");
  });
});

describe("formatDayHeading", () => {
  it("should call the current day Hoje", () => {
    expect(formatDayHeading("2026-11-26", "2026-11-26")).toEqual({
      label: "Hoje",
      date: "26 de novembro",
    });
  });

  it("should call the previous day Ontem", () => {
    expect(formatDayHeading("2026-11-25", "2026-11-26").label).toBe("Ontem");
  });

  it("should find Ontem across a month change", () => {
    expect(formatDayHeading("2026-11-30", "2026-12-01").label).toBe("Ontem");
  });

  it("should use the capitalized weekday without -feira for older days", () => {
    expect(formatDayHeading("2026-11-24", "2026-11-26")).toEqual({
      label: "Terça",
      date: "24 de novembro",
    });
  });

  it("should keep weekend days as they are", () => {
    expect(formatDayHeading("2026-11-22", "2026-11-26").label).toBe("Domingo");
  });
});

describe("formatTime", () => {
  it("should show the time in 24 hours in the local timezone", () => {
    expect(formatTime(new Date("2026-11-27T00:40:00Z"))).toBe("21:40");
  });

  it("should accept an ISO string", () => {
    expect(formatTime("2026-11-26T12:05:00Z")).toBe("09:05");
  });
});

describe("formatNextWeekStart", () => {
  it("should show the weekday, the day and the month", () => {
    expect(formatNextWeekStart("2026-11-29")).toBe("domingo, 29 de novembro");
  });
});
