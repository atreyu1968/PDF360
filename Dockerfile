# syntax=docker/dockerfile:1
FROM node:22-alpine AS builder
RUN apk add --no-cache git zip unzip
WORKDIR /app
COPY UPSTREAM.lock /overlay/UPSTREAM.lock
RUN git init . && git remote add origin https://github.com/PDFCraftTool/pdfcraft.git && git fetch --depth=1 origin "$(cat /overlay/UPSTREAM.lock)" && git checkout --detach FETCH_HEAD && test "$(git rev-parse HEAD)" = "$(cat /overlay/UPSTREAM.lock)"
COPY . /overlay/
ARG SITE_URL=https://pdf360.redfp360.net
ARG APP_VERSION=1.1.0-dev
ARG GOOGLE_OAUTH_CLIENT_ID=""
ARG GOOGLE_PICKER_API_KEY=""
ARG GOOGLE_CLOUD_PROJECT_NUMBER=""
ENV DISABLE_UPDATE_CHECK=true DOCKER_BUILD=true BASE_PATH=""
RUN node /overlay/scripts/brand.mjs /app "$SITE_URL" && node /overlay/scripts/dashboard.mjs /app && node /overlay/scripts/icons.mjs /app/public && node /overlay/scripts/studio.mjs /app && node /overlay/scripts/studio-safety.mjs /app && node /overlay/scripts/conversion.mjs /app && node /overlay/scripts/security.mjs /app && node /overlay/scripts/mobile.mjs /app && node /overlay/scripts/ai.mjs /app && node /overlay/scripts/validation.mjs /app && node /overlay/scripts/integrations.mjs /app && mkdir -p /source && tar --exclude=.git -czf /source/pdf360-source.tar.gz -C / app overlay
RUN cd /overlay && sh scripts/package-extensions.sh && mkdir -p /app/public/addons && cp dist/*.zip dist/SHA256SUMS /app/public/addons/
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts
RUN --mount=type=cache,target=/root/.npm --mount=type=cache,target=/app/.next/cache npm run build
RUN test -s out/index.html && test -s out/es/index.html

FROM nginx:1.28-alpine
LABEL org.opencontainers.image.title="PDF360" org.opencontainers.image.source="https://github.com/atreyu1968/PDF360" org.opencontainers.image.licenses="AGPL-3.0"
COPY --from=builder /app/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=builder /app/out /website/pdfcraft
COPY --from=builder /source/pdf360-source.tar.gz /website/pdfcraft/pdf360-source.tar.gz
COPY --from=builder /app/LICENSE /website/pdfcraft/LICENSE.txt
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD wget -q -O /dev/null http://127.0.0.1/es/ || exit 1
