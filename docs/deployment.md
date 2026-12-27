# Deploying GoldmanStacks

GitHub Actions checks pull requests. Cloud Build deploys the API and Vercel deploys the frontend. I ran the backend pipeline successfully by hand before enabling automatic builds on `main`.

```mermaid
flowchart TD
    PR[Pull request] --> BE[Backend checks]
    PR --> FE[Frontend checks]
    BE --> Gate[Required checks pass]
    FE --> Gate
    Gate -->|Merge| Main[Change on main]
    Main --> CB[Cloud Build]
    CB --> Build[Build API image]
    Build --> Push[Push SHA tag to Artifact Registry]
    Push --> Update[Update migration job image]
    Update --> Run[Execute job and wait]
    Run -->|Success| API[Update Cloud Run API revision]
    Run -->|Failure| Stop[Stop backend release]
    Main --> V[Vercel build and deployment]
```

## Hosting and configuration

I provisioned the Google Cloud resources in `europe-west1` manually. The project doesn't use Infrastructure as Code. See [Architecture](architecture.md) for networking, sidecars and permissions.

- **Secret Manager** supplies `DATABASE_URL` to the API and migration job, and `JWT_SECRET` to the API.
- **Cloud Run** supplies `PORT`. Set `NODE_ENV` to `production` and `FRONTEND_ORIGIN` to the exact browser origin without a trailing slash. See [API settings](../src/config/env.ts).
- **Vercel** embeds `VITE_API_URL` at build time. Use the public API base URL without a trailing slash. Keep secrets out of frontend variables.

## Release sequence

Both [GitHub Actions jobs](../.github/workflows/tests.yaml) must pass before merging into `main`. `all-checks` applies migrations to an isolated PostgreSQL database, then type-checks, tests and builds the API. `frontend-checks` lints and builds the React app.

The [Cloud Build pipeline](../cloudbuild.yaml) runs five steps on changes to `main`.

1. Build the [Docker image](../Dockerfile) from the repository root.
2. Push `goldmanstacks/api:$COMMIT_SHA` to Artifact Registry.
3. Update the Cloud Run job `goldmanstacks-migrate` with that image.
4. Execute the job and wait for `prisma migrate deploy` to apply the [committed migrations](../prisma/migrations).
5. Deploy the same image as a new `goldmanstacks-api` revision **only if the job succeeds**.

The job preserves Prisma's exit status while shutting down the proxy gracefully. A migration failure stops the backend release, but Vercel can still publish the new frontend. Keep API contracts compatible across releases.

## Manual deployment and verification

**Deployments aren't serialised.** Overlapping builds can overwrite the migration job's image before it runs.

1. Check for active builds and migration jobs. Confirm the intended commit on `main` hasn't already deployed.
2. Run the existing trigger for `main` in Cloud Build and check the commit SHA.
3. Confirm migrations succeeded and the new Cloud Run revision is ready and receiving traffic.
4. Check that `GET /health` returns 200. This doesn't test database access.
5. Verify Vercel's production commit and domain assignments. Check that the [demo](https://goldmanstacks.codedbycharles.com) and [short link](https://gs.codedbycharles.com) open on the origin allowed by `FRONTEND_ORIGIN`.
6. Sign in, create a quote with fictional data and reopen it from history. Refresh the page to check the [Vercel rewrite](../frontend/vercel.json).

## Rollback and recovery

If migrations fail, check the job logs and migration history before retrying. Some changes may already have applied.

**Rolling back a Cloud Run revision does not reverse database migrations.** Check that the earlier API supports the current schema before routing traffic back. Vercel can roll back the frontend independently if it still works with the deployed API.

Before restoring a database backup, identify any data written since the backup that would be lost.
