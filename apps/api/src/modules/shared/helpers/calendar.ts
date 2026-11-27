import type { CalendarWeek } from "../interfaces/calendar.interface";

export const DEFAULT_TIMEZONE = "America/Sao_Paulo";

export const isValidTimezone = (timezone: string) => {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

export const parseTimezone = (value: string | null | undefined) =>
  value && isValidTimezone(value) ? value : undefined;

export const getLocalDate = (timezone: string, date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

export const addDays = (isoDate: string, days: number) => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const getCalendarWeek = (
  timezone: string,
  now = new Date(),
): CalendarWeek => {
  const today = getLocalDate(timezone, now);
  const dayOfWeek = new Date(`${today}T00:00:00Z`).getUTCDay();
  const weekStart = addDays(today, -dayOfWeek);

  return {
    today,
    weekStart,
    weekEnd: addDays(weekStart, 6),
    nextWeekStart: addDays(weekStart, 7),
  };
};

export const isWithinWeek = (isoDate: string, week: CalendarWeek) =>
  isoDate >= week.weekStart && isoDate <= week.weekEnd;
