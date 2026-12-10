FROM node:24-alpine AS base
ENV PNPM_HOME=/pnpm
ENV PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /repo

FROM base AS build
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile --filter @minishop/web...
COPY apps/web apps/web
ARG VITE_API_URL
ENV VITE_API_URL=${VITE_API_URL}
RUN pnpm --filter @minishop/web run gen:i18n && pnpm --filter @minishop/web run build

FROM node:24-alpine AS runtime
RUN npm install --global serve@14.2.8
WORKDIR /app
COPY --from=build /repo/apps/web/dist ./dist
USER node
EXPOSE 3000
CMD ["serve", "--single", "--no-clipboard", "--listen", "tcp://0.0.0.0:3000", "dist"]
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 CMD wget -qO- http://127.0.0.1:3000/ >/dev/null || exit 1
