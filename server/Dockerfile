# Build từ thư mục gốc repo:  docker build -f server/Dockerfile -t vtm-api .
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --workspace server --include-workspace-root
COPY shared shared
COPY server server
RUN npm run build -w server

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json* ./
COPY server/package.json server/
COPY web/package.json web/
RUN npm ci --workspace server --omit=dev --include-workspace-root
COPY --from=build /app/server/dist server/dist
EXPOSE 8787
CMD ["node", "server/dist/index.js"]
