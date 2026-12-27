# GoldmanStacks architecture

Vercel hosts the React app. The browser calls an Express API on Cloud Run, which stores users and quotes in PostgreSQL 16 on Cloud SQL.

```mermaid
flowchart LR
    V[Vercel frontend] -->|HTML and assets| B[Browser]
    B -->|HTTPS| A
    subgraph S[Cloud Run API service]
        A[Express API] -->|Loopback| P[Cloud SQL Auth Proxy]
    end
    subgraph J[Cloud Run migration job]
        M[Prisma CLI] -->|Loopback| Q[Cloud SQL Auth Proxy]
    end
    SM[Secret Manager] -->|Database and JWT secrets| A
    SM -->|Database secret| M
    P -->|Direct VPC egress| N[VPC network]
    Q -->|Direct VPC egress| N
    N -->|Private IP| D[Cloud SQL for PostgreSQL 16]
```

## API and authentication

| Route | Access and behaviour |
| --- | --- |
| `GET /health` | Public process check. Does not query PostgreSQL. |
| `POST /auth/register` | Public. Creates an account and issues a JWT. |
| `POST /auth/login` | Public. Checks credentials and issues a JWT. |
| `GET /auth/me` | Returns the authenticated user's profile. |
| `POST /quotes` | Calculates and saves a quote for the authenticated user. |
| `GET /quotes` | Returns that user's full history, newest first. |
| `GET /quotes/:id` | Returns one owned quote. Missing and other users' records both return 404. |

The [authentication service](../src/services/auth.service.ts) hashes passwords with bcrypt and issues a JWT on registration or login. The [browser client](../frontend/src/services/api.ts) keeps the token in session storage and sends it as a bearer token.

Cloud Run accepts public requests. [Express](../src/app.ts) limits CORS to one frontend origin, and [middleware](../src/middleware/auth.middleware.ts) verifies the JWT on protected routes. The [quote repository](../src/repositories/quote.repository.ts) filters history by the authenticated user's ID and checks ownership on individual lookups.

Login and registration [share a limit](../src/middleware/rate-limit.middleware.ts) of 20 requests per IP every 15 minutes in production.

## Quote calculation

The [calculator](../src/services/cover-calculation.service.ts) uses a modified DIME model (Debt, Income, Mortgage and Education). It combines debts, income replacement and the mortgage balance with household expenses and a general allowance for dependants in place of a separate education estimate. Savings and existing life cover reduce the gap.

Age and cover determine the estimated monthly premium. The risk band also considers dependants. The [database](../prisma/schema.prisma) stores inputs and results together so past estimates survive changes to the formula. Partner income is saved but currently has no effect on the quote.

## Cloud infrastructure

[Cloud Build](../cloudbuild.yaml) runs migrations through a separate Cloud Run job without connecting to PostgreSQL itself. The job preserves the Prisma exit status while shutting down its proxy gracefully. Cloud Build waits for success before updating the API.

The API and job each depend on a Cloud SQL Auth Proxy sidecar passing its startup health check. Direct VPC egress lets both proxies reach Cloud SQL over private IP.

Dedicated build and runtime service accounts have resource-scoped IAM permissions. The build account publishes images, updates Cloud Run and triggers the job. Runtime access covers Cloud SQL and the required Secret Manager secrets. Both workloads need database credentials. Only the API needs the JWT signing secret.

## Architectural trade-offs

- **One [Docker image](../Dockerfile)** keeps the API and migrations on the same commit, but ships the Prisma CLI with the API.
- **A separate job** keeps migrations out of API startup and adds a step to each [backend deployment](deployment.md).
- **Proxy sidecars** handle Cloud SQL authentication and encryption for both Prisma Client and the CLI. Direct private IP connections with TLS could avoid the extra containers. A language connector would still need a separate solution for CLI access.
- **Independent hosting** lets Vercel and Cloud Run release separately. The frontend must tolerate the previous API version if migrations delay or block a release.

## Known limitations

- Cover, premiums and risk bands use simplified rules without actuarial pricing or underwriting.
- Rate limits reset on restart and vary across instances because counters live in memory.
- Express trusts one proxy hop in production. Verify that this gives the limiter the correct client IP on the deployed request path.
- Page scripts can read the JWT in session storage. Tokens have no refresh or revocation mechanism.
- Registration returns 409 for an existing email, which can reveal account membership.
