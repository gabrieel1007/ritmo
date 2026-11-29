import { app } from "./app";
import { env } from "./env";
import { client } from "./modules/shared/database";
import { MAX_BODY_BYTES } from "./modules/shared/http/body-guard";

app.listen({ port: env.PORT, maxRequestBodySize: MAX_BODY_BYTES * 2 });

console.info(`API running at http://${app.server?.hostname}:${app.server?.port}`);

const shutdown = async () => {
  await app.stop();
  await client.end();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
