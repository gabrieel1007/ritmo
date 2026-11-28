FROM oven/bun:1.3-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY packages/schemas/package.json ./packages/schemas/
RUN bun install --frozen-lockfile --filter web

FROM oven/bun:1.3-alpine AS build
WORKDIR /app
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY --from=deps /app/packages/schemas/node_modules ./packages/schemas/node_modules
COPY package.json ./
COPY packages/schemas ./packages/schemas
COPY apps/web ./apps/web

WORKDIR /app/apps/web
RUN bun run build && bun run build:server

FROM oven/bun:1.3-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8080
ENV STATIC_DIR=/app/dist

COPY --from=build /app/apps/web/dist ./dist
COPY --from=build /app/apps/web/dist-server/server.js ./server.js

USER bun
EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=5 \
  CMD wget -qO- "http://localhost:${PORT}/health" || exit 1

CMD ["bun", "server.js"]
