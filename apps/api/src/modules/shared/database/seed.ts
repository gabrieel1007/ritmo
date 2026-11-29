import { eq } from "drizzle-orm";
import { addDays, DEFAULT_TIMEZONE, getCalendarWeek } from "../helpers/calendar";
import { client, db } from "./index";
import { accounts, goalCompletions, goals, users } from "./schema";

const seedUser = {
  name: "Steve Rogers",
  email: "steve@email.com",
  password: "Senha@123",
  timezone: DEFAULT_TIMEZONE,
};

const seedGoals = [
  { title: "Meditar", weeklyFrequency: 5 },
  { title: "Praticar exercício", weeklyFrequency: 4 },
  { title: "Ler 20 páginas do livro do clube de leitura", weeklyFrequency: 3 },
  { title: "Acordar às 6h", weeklyFrequency: 7 },
  { title: "Beber 2 litros de água", weeklyFrequency: 7 },
  { title: "Nadar", weeklyFrequency: 2 },
  { title: "Estudar inglês", weeklyFrequency: 3 },
  { title: "Ligar para a vó", weeklyFrequency: 1 },
];

const seedCompletions = [
  { daysAgo: 0, title: "Beber 2 litros de água", time: "21:40" },
  { daysAgo: 0, title: "Meditar", time: "19:05" },
  { daysAgo: 0, title: "Ler 20 páginas do livro do clube de leitura", time: "12:30" },
  { daysAgo: 0, title: "Praticar exercício", time: "07:15" },
  { daysAgo: 0, title: "Acordar às 6h", time: "06:02" },
  { daysAgo: 1, title: "Ligar para a vó", time: "20:11" },
  { daysAgo: 1, title: "Beber 2 litros de água", time: "18:47" },
  { daysAgo: 1, title: "Estudar inglês", time: "14:00" },
  { daysAgo: 1, title: "Acordar às 6h", time: "06:10" },
  { daysAgo: 2, title: "Nadar", time: "19:30" },
  { daysAgo: 2, title: "Beber 2 litros de água", time: "17:22" },
  { daysAgo: 2, title: "Meditar", time: "08:00" },
  { daysAgo: 2, title: "Acordar às 6h", time: "06:05" },
  { daysAgo: 3, title: "Beber 2 litros de água", time: "16:40" },
  { daysAgo: 3, title: "Estudar inglês", time: "15:10" },
  { daysAgo: 3, title: "Praticar exercício", time: "07:20" },
  { daysAgo: 4, title: "Beber 2 litros de água", time: "15:00" },
  { daysAgo: 4, title: "Meditar", time: "10:12" },
  { daysAgo: 4, title: "Acordar às 6h", time: "06:30" },
];

const timezoneOffsetMs = (timezone: string, date: Date) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const asUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
  return asUtc - date.getTime();
};

const localDateTimeToUtc = (isoDate: string, time: string, timezone: string) => {
  const guess = new Date(`${isoDate}T${time}:00Z`);
  return new Date(guess.getTime() - timezoneOffsetMs(timezone, guess));
};

const MINUTES_PER_DAY = 24 * 60;

const beforeNow = (now: Date, time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const minutesUntilMidnight = MINUTES_PER_DAY - (hours * 60 + minutes);
  return new Date(now.getTime() - minutesUntilMidnight * 1000);
};

const seed = async () => {
  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, seedUser.email),
  });

  if (existingUser) {
    console.log(`Usuário já criado: ${seedUser.email}`);
    return;
  }

  const week = getCalendarWeek(seedUser.timezone);
  const now = new Date();
  const passwordHash = await Bun.password.hash(seedUser.password, { algorithm: "argon2id" });

  const result = await db.transaction(async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({ name: seedUser.name, email: seedUser.email, timezone: seedUser.timezone })
      .returning();

    await tx.insert(accounts).values({
      userId: user.id,
      provider: "password",
      providerAccountId: user.email,
      passwordHash,
    });

    const createdGoals = await tx
      .insert(goals)
      .values(seedGoals.map((goal) => ({ ...goal, userId: user.id })))
      .returning();
    const goalIdByTitle = new Map(createdGoals.map((goal) => [goal.title, goal.id]));

    const completions = seedCompletions
      .map((completion) => {
        const completedOn = addDays(week.today, -completion.daysAgo);
        const plannedAt = localDateTimeToUtc(completedOn, completion.time, seedUser.timezone);
        const completedAt = plannedAt <= now ? plannedAt : beforeNow(now, completion.time);
        return { ...completion, completedOn, completedAt };
      })
      .filter(({ completedOn }) => completedOn >= week.weekStart);

    if (completions.length > 0) {
      await tx.insert(goalCompletions).values(
        completions.map(({ title, completedOn, completedAt }) => ({
          goalId: goalIdByTitle.get(title) as string,
          userId: user.id,
          completedOn,
          completedAt,
        })),
      );
    }

    return { goals: createdGoals.length, completions: completions.length };
  });

  console.info(
    `Seeded ${seedUser.email}: ${result.goals} goals, ${result.completions} of ${seedCompletions.length} completions (week ${week.weekStart} to ${week.weekEnd}, today ${week.today}).`,
  );

  if (result.completions < seedCompletions.length) {
    console.warn(
      "Some completions were skipped because they fall before the start of this week. Run the seed again later in the week (from Thursday) to get all of them.",
    );
  }
};

try {
  await seed();
} finally {
  await client.end();
}
