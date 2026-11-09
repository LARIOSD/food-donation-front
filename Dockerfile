FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && corepack install
RUN pnpm install --frozen-lockfile
COPY . .
ARG VITE_KITCHEN_URL=http://localhost:3002
ARG VITE_PANTRY_URL=http://localhost:3001
ARG VITE_ASSISTANT_URL=http://localhost:3002
ARG VITE_WS_URL=
ENV VITE_KITCHEN_URL=$VITE_KITCHEN_URL
ENV VITE_PANTRY_URL=$VITE_PANTRY_URL
ENV VITE_ASSISTANT_URL=$VITE_ASSISTANT_URL
ENV VITE_WS_URL=$VITE_WS_URL
RUN pnpm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
