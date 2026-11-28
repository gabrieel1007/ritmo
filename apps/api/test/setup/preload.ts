const DEFAULT_TEST_DATABASE_URL = "postgres://postgres:postgres@localhost:5432/ritmo_test";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;
process.env.USER_OPENAPI ??= "test";
process.env.PASSWORD_OPENAPI ??= "test";
process.env.SMTP_HOST = "";
