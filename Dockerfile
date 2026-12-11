# Self-hosted Next.js. Build on a bigger machine than the 1 GB server and copy the image over.
# DJANGO_ORIGIN is fixed at build time (rewrites are compiled in).
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG DJANGO_ORIGIN=https://backend.sscpitara.in
ENV DJANGO_ORIGIN=$DJANGO_ORIGIN SITE_URL=https://www.sscpitara.in NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOSTNAME=0.0.0.0 SITE_URL=https://www.sscpitara.in DJANGO_ORIGIN=https://backend.sscpitara.in NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
