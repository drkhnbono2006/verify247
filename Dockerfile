FROM node:20-slim AS base
WORKDIR /app

# --- Build frontend ---
FROM base AS web-build
COPY web/package*.json ./web/
RUN cd web && npm ci
COPY web/ ./web/
RUN cd web && npm run build

# --- Build client bundle ---
FROM base AS client-build
COPY package*.json ./
RUN npm ci
COPY tsconfig*.json ./
COPY client/ ./client/
RUN npx tsx client/build.ts

# --- Build server ---
FROM base AS server-build
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY server/ ./server/
RUN npx tsc

# --- Production ---
FROM node:20-slim AS production
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=web-build /app/web/dist ./web/dist
COPY --from=client-build /app/dist/client ./dist/client
COPY --from=server-build /app/dist/server ./dist/server
COPY integration-example/ ./integration-example/

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

VOLUME ["/app/data"]

CMD ["node", "dist/server/src/index.js"]
