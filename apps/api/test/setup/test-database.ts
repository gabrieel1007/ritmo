import { afterAll, afterEach, beforeAll } from "bun:test";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { env } from "../../src/env";
import { signUpLimiter } from "../../src/modules/auth/controllers/sign-up.controller";
import { db } from "../../src/modules/shared/database";

const MIGRATIONS_FOLDER = `${import.meta.dir}/../../drizzle`;

let databaseReady: Promise<void> | undefined;

const getDatabaseName = () => new URL(env.DATABASE_URL).pathname.slice(1);

const assertTestDatabase = () => {
  if (!getDatabaseName().endsWith("_test")) {
    throw new Error(
      `Tests must run against a database ending with "_test", got "${getDatabaseName()}"`,
    );
  }
};

const ensureDatabaseExists = async () => {
  const adminUrl = new URL(env.DATABASE_URL);
  adminUrl.pathname = "/postgres";
  const admin = postgres(adminUrl.toString(), { max: 1, onnotice: () => {} });
  const name = getDatabaseName();

  const [{ exists }] = await admin<{ exists: boolean }[]>`
    select exists(select 1 from pg_database where datname = ${name}) as exists
  `;

  if (!exists) await admin.unsafe(`create database "${name}"`);
  await admin.end();
};

export const setupTestDatabase = () => {
  databaseReady ??= (async () => {
    assertTestDatabase();
    await ensureDatabaseExists();
    await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
  })();

  return databaseReady;
};

export const resetTestDatabase = async () => {
  assertTestDatabase();
  await db.execute(sql`
    truncate table
      goal_completions,
      goals,
      password_reset_tokens,
      sessions,
      accounts,
      users
    restart identity cascade
  `);
};

export const useTestDatabase = () => {
  beforeAll(async () => {
    await setupTestDatabase();
    await resetTestDatabase();
  });
  afterEach(async () => {
    await resetTestDatabase();
    signUpLimiter.clear();
  });
  afterAll(resetTestDatabase);
};
