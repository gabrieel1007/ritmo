const DEFAULT_TEST_DATABASE_URL = "postgres://postgres:postgres@localhost:5432/ritmo_test";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? DEFAULT_TEST_DATABASE_URL;
process.env.USER_OPENAPI ??= "test";
process.env.PASSWORD_OPENAPI ??= "test";
process.env.SMTP_HOST = "";
process.env.TRUST_PROXY = "false";
process.env.GOOGLE_CLIENT_ID = "";
process.env.GOOGLE_CLIENT_SECRET = "";
process.env.GOOGLE_REDIRECT_URI = "";
