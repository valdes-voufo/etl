# Stage 1: Build
FROM node:22-alpine AS build

WORKDIR /app

# Corepack aktivieren und feste PNPM-Version verwenden
RUN corepack enable \
    && corepack prepare pnpm@10.20.0 --activate \
    && corepack use pnpm@10.20.0 \
    && pnpm --version

# Quellcode kopieren
COPY . .

# PNPM-Installation ohne Rückfragen
ENV PNPM_INTERACTIVE=false
RUN pnpm install --ignore-scripts --no-frozen-lockfile --include-workspace-root

# Build ausführen
RUN pnpm run build

# Stage 2: Production
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
