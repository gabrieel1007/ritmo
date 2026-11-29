import { describe, expect, it } from "bun:test";
import { app } from "../../../src/app";

type Operation = {
  requestBody?: { content: Record<string, { schema?: { examples?: unknown[] } }> };
  responses?: Record<string, unknown>;
};

const credentials = Buffer.from(
  `${process.env.USER_OPENAPI}:${process.env.PASSWORD_OPENAPI}`,
).toString("base64");

const loadOperations = async () => {
  const response = await app.handle(
    new Request("http://localhost/docs/json", {
      headers: { authorization: `Basic ${credentials}` },
    }),
  );
  const spec = (await response.json()) as { paths: Record<string, Record<string, Operation>> };

  return Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, operation]) => ({
      route: `${method.toUpperCase()} ${path}`,
      operation,
    })),
  );
};

describe("GET /docs/json", () => {
  it("should document the responses of every route", async () => {
    const operations = await loadOperations();

    const undocumented = operations
      .filter(({ operation }) => Object.keys(operation.responses ?? {}).length === 0)
      .map(({ route }) => route);

    expect(operations.length).toBeGreaterThan(0);
    expect(undocumented).toEqual([]);
  });

  it("should document every request body as JSON with an example", async () => {
    const operations = await loadOperations();
    const withBody = operations.filter(({ operation }) => operation.requestBody);

    const incomplete = withBody
      .filter(({ operation }) => {
        const json = operation.requestBody?.content["application/json"];
        return !json?.schema?.examples?.length;
      })
      .map(({ route }) => route);

    expect(withBody.length).toBeGreaterThan(0);
    expect(incomplete).toEqual([]);
  });
});
