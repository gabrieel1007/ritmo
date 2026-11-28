const parseLocalDate = (isoDate: string) => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const toIsoDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const monthName = (date: Date) => new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date);

const fullDate = (date: Date) =>
  new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" }).format(date);

export const formatWeekRange = (weekStart: string, weekEnd: string) => {
  const start = parseLocalDate(weekStart);
  const end = parseLocalDate(weekEnd);
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();

  if (sameMonth) return `${start.getDate()} a ${end.getDate()} de ${monthName(start)}`;
  return `${start.getDate()} de ${monthName(start)} a ${end.getDate()} de ${monthName(end)}`;
};

export const formatDayHeading = (completedOn: string, today: string) => {
  const date = parseLocalDate(completedOn);
  const dateLabel = fullDate(date);

  if (completedOn === today) return { label: "Hoje", date: dateLabel };

  const yesterday = parseLocalDate(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (completedOn === toIsoDate(yesterday)) return { label: "Ontem", date: dateLabel };

  const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long" })
    .format(date)
    .replace("-feira", "");

  return { label: weekday.charAt(0).toUpperCase() + weekday.slice(1), date: dateLabel };
};

export const formatTime = (completedAt: string | Date) =>
  new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", hour12: false }).format(
    new Date(completedAt),
  );

export const formatNextWeekStart = (nextWeekStart: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseLocalDate(nextWeekStart));
