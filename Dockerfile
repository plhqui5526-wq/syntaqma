# syntax=docker/dockerfile:1
FROM oven/bun:1.4.2 AS bun
FROM node:24.21.0-bookworm-slim AS workspace
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

FROM workspace AS build
RUN bun install --frozen-lockfile
COPY apps/api/nest-cli.json apps/api/tsconfig*.json apps/api/
COPY apps/api/src/ apps/api/src/
COPY apps/web/index.html apps/web/tsconfig*.json apps/web/vite.config.ts apps/web/
COPY apps/web/src/ apps/web/src/
COPY apps/web/public/syntaqma-logo.svg apps/web/public/
RUN bun run build:api && bun run build:web && \
    find apps/api/dist -type f ! -name '*.js' -delete

FROM workspace AS dependencies
RUN bun install --frozen-lockfile --production --filter api && \
    cd apps/api && node --input-type=module -e "import * as argon2 from 'argon2'; await argon2.hash('container-build-check')"

FROM node:24.21.0-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/apps/api/node_modules ./apps/api/node_modules
COPY --from=dependencies /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/web/dist ./apps/web/dist
COPY --from=build /app/apps/web/src/styles/fonts/OFL-Nunito-Sans.txt ./apps/web/OFL-Nunito-Sans.txt
USER node
WORKDIR /app/apps/api
EXPOSE 8080
CMD ["node", "dist/main.js"]
