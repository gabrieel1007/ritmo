import { app } from "../../src/app";

const SESSION_COOKIE = "ritmo_session";

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

export type TestResponse<TBody = any> = {
  status: number;
  body: TBody;
  headers: Headers;
};

export class TestClient {
  private sessionToken = "";

  constructor(private readonly timezone = "America/Sao_Paulo") {}

  get isSignedIn() {
    return this.sessionToken.length > 0;
  }

  get<TBody = any>(path: string) {
    return this.request<TBody>("GET", path);
  }

  post<TBody = any>(path: string, body?: unknown) {
    return this.request<TBody>("POST", path, body);
  }

  postRaw<TBody = any>(path: string, rawBody: string) {
    return this.request<TBody>("POST", path, undefined, rawBody);
  }

  patch<TBody = any>(path: string, body?: unknown) {
    return this.request<TBody>("PATCH", path, body);
  }

  delete<TBody = any>(path: string) {
    return this.request<TBody>("DELETE", path);
  }

  private async request<TBody>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    rawBody?: string,
  ): Promise<TestResponse<TBody>> {
    const payload = rawBody ?? (body === undefined ? undefined : JSON.stringify(body));
    const headers = new Headers({ "x-timezone": this.timezone });
    if (payload !== undefined) headers.set("content-type", "application/json");
    if (this.sessionToken) {
      headers.set("cookie", `${SESSION_COOKIE}=${this.sessionToken}`);
    }

    const response = await app.handle(
      new Request(`http://localhost${path}`, {
        method,
        headers,
        body: payload,
      }),
    );

    this.storeSessionCookie(response.headers.get("set-cookie"));

    const text = await response.text();
    return {
      status: response.status,
      body: (text ? JSON.parse(text) : null) as TBody,
      headers: response.headers,
    };
  }

  private storeSessionCookie(setCookie: string | null) {
    const match = setCookie?.match(new RegExp(`${SESSION_COOKIE}=([^;]*)`));
    if (match) this.sessionToken = match[1];
  }
}
