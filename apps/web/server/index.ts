import { resolve, sep } from "node:path";
import { env } from "./env";

const staticDir = resolve(env.STATIC_DIR);
const indexFile = Bun.file(`${staticDir}/index.html`);
const apiUrl = new URL(env.API_URL);

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

const hopByHopHeaders = ["host", "connection", "keep-alive", "transfer-encoding", "upgrade"];

const proxyToApi = (request: Request, url: URL, clientIp: string | undefined) => {
  const target = new URL(url.pathname + url.search, apiUrl);
  const headers = new Headers(request.headers);
  for (const header of hopByHopHeaders) headers.delete(header);
  if (clientIp) headers.set("X-Forwarded-For", clientIp);
  headers.set("X-Forwarded-Proto", url.protocol.replace(":", ""));

  return fetch(target, {
    method: request.method,
    headers,
    body: request.body,
    redirect: "manual",
  }).catch(() => Response.json({ code: "API_UNAVAILABLE" }, { status: 502 }));
};

const resolveStaticPath = (pathname: string) => {
  const filePath = resolve(staticDir, `.${decodeURIComponent(pathname)}`);
  return filePath.startsWith(staticDir + sep) ? filePath : null;
};

const serveStatic = async (url: URL) => {
  const filePath = resolveStaticPath(url.pathname);
  const file = filePath ? Bun.file(filePath) : null;

  if (file && (await file.exists())) {
    const isHashedAsset = url.pathname.startsWith("/assets/");
    return new Response(file, {
      headers: {
        ...securityHeaders,
        "Cache-Control": isHashedAsset ? "public, max-age=31536000, immutable" : "no-cache",
      },
    });
  }

  if (url.pathname.startsWith("/assets/")) {
    return new Response("Not found", { status: 404, headers: securityHeaders });
  }

  return new Response(indexFile, {
    headers: { ...securityHeaders, "Cache-Control": "no-cache" },
  });
};

const server = Bun.serve({
  port: env.PORT,
  async fetch(request, server) {
    const url = new URL(request.url);

    if (url.pathname === "/health") return new Response("ok");

    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return proxyToApi(request, url, server.requestIP(request)?.address);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: securityHeaders });
    }

    return serveStatic(url);
  },
});

console.log(`Web server listening on port ${server.port}, proxying /api to ${apiUrl.origin}`);
