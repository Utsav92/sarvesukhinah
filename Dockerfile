# SarveSukhinah web app. Built and run by DigitalOcean App Platform (or any container host).
FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
# Dependencies first (cached unless package files change). postinstall runs `prisma generate`.
COPY package.json package-lock.json ./
COPY prisma ./prisma
COPY prisma.config.ts ./
RUN npm ci
COPY . .
# The build needs no database: pages that read data render per request.
RUN npm run build
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080
# Never run as root in production.
RUN useradd -m app && chown -R app /app
USER app
CMD ["sh", "-c", "npm run start -- -p ${PORT:-8080} -H 0.0.0.0"]
