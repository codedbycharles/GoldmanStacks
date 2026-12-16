
FROM node:24-slim

WORKDIR /app

# Install dependencies using the lockfile.
COPY package.json package-lock.json ./
RUN npm ci

# Prisma needs its configuration and schema to generate the client.
COPY prisma.config.ts ./
COPY prisma ./prisma

# Generate Prisma Client for the container's Linux environment.
# The placeholder URL is used only while generating the client.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" \
    npx prisma generate

# Copy the backend source and TypeScript configuration.
COPY tsconfig.json ./
COPY src ./src

# Compile the Express backend.
RUN npm run build

# Cloud Run supplies PORT at runtime (normally 8080).
EXPOSE 8080

# Start the compiled Express application.
CMD ["npm", "run", "start"]
