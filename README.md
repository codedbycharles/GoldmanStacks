# GoldmanStacks

GoldmanStacks is a personal project I built to brush up on full-stack development, CRUD operations, cloud infrastructure and CI/CD. Naturally, I chose life insurance as the subject matter because that's what everyone spends their free time thinking about.

Users can create an account, generate estimated life cover quotes and revisit their quote history. It's essentially a small application with a disproportionately large amount of infrastructure behind it.

[Live demo](https://goldmanstacks.codedbycharles.com)

**Use fictional data.** The demo saves your inputs and results. It offers no insurance or financial advice.

## Tech stack

- **Frontend:** React, TypeScript, Vite, React Router
- **Backend:** Node.js, Express, TypeScript, Zod
- **Database:** PostgreSQL 16, Prisma
- **Testing:** Vitest, Supertest
- **Infrastructure:** Docker, Google Cloud, Vercel
- **CI/CD:** GitHub Actions, Cloud Build

[Architecture and quote calculation](docs/architecture.md) · [Deployment and rollback](docs/deployment.md)

## Local development

You'll need Node.js 24+, npm and Docker with Compose v2. Start Docker and run these commands from the repository root on a fresh checkout.

```sh
npm ci
npm --prefix frontend ci
cp .env.example .env
cp frontend/.env.example frontend/.env
```

Set `JWT_SECRET` in `.env` to a random value of at least 32 characters. Check the example settings against your local ports.

- `DATABASE_URL` points to [PostgreSQL](docker-compose.yml) on port 5432.
- `FRONTEND_ORIGIN` matches Vite (`http://localhost:5173`).
- `VITE_API_URL` in `frontend/.env` points to Express (`http://localhost:3000`).

```sh
docker compose up -d postgres
docker compose exec postgres pg_isready -U postgres -d goldmanstacks
```

Once PostgreSQL accepts connections, run the following.

```sh
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Run `npm --prefix frontend run dev` in another terminal. Open [the app](http://localhost:5173) or check [API health](http://localhost:3000/health). If Vite changes ports, update `FRONTEND_ORIGIN` and restart Express.

Stop both servers with Ctrl+C, then run `docker compose stop postgres`. For background development, `npm run dev:up` starts PostgreSQL and Express. **`npm run dev:down` also quits Docker Desktop.**

## Tests and checks

Vitest and Supertest cover calculations, authentication, quote ownership and HTTP behaviour. **Tests delete test users.** Unset any exported `DATABASE_URL` and copy the test example once.

```sh
cp .env.test.example .env.test
```

Before continuing, ensure `DATABASE_URL` in `.env.test` points to the isolated local test database (`smart_cover_assistant_test`) on port 5433. Never run tests against the development or hosted database.

```sh
docker compose -p goldmanstacks-test -f docker-compose.test.yml up -d --wait
npx dotenv -e .env.test -- prisma generate
npx dotenv -e .env.test -- prisma migrate deploy
npm run typecheck
npm test
npm run build
docker compose -p goldmanstacks-test -f docker-compose.test.yml down
npm --prefix frontend run lint
npm --prefix frontend run build
```

For watch mode, run `npm run test:watch` before stopping the test database. Frontend checks cover linting and compilation only.

## CI/CD

- GitHub Actions runs backend and frontend checks on pull requests.
- Branch protection requires these checks to pass before merging into `main`.
- On changes to `main`, Cloud Build builds and publishes the Docker image, runs database migrations and deploys the API to Cloud Run if migrations succeed.
- Vercel deploys the frontend independently from `main`.
