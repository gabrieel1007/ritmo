import { afterEach, mock } from "bun:test";

type FetchHandler = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

const originalFetch = globalThis.fetch;

export const mockFetch = (handler: FetchHandler) => {
  const fetchMock = mock(handler);
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

export const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

export const restoreFetchAfterEach = () => {
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });
};
