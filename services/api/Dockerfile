# Dev-oriented image for the API. Build context is the repo root (see docker-compose.yml).
FROM node:20-slim

# openssl is needed by Prisma.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install workspace deps (root manifest + the api + packages manifests).
COPY package.json package-lock.json* ./
COPY services/api/package.json services/api/
COPY packages ./packages
RUN npm install

# App source (overlaid by a bind mount in compose for hot reload).
COPY services/api ./services/api
COPY tsconfig.base.json ./

WORKDIR /app/services/api
RUN npx prisma generate

EXPOSE 8000
CMD ["npm", "run", "dev"]
