# Deployment checklist (Render)

This project is a multi-service Docker application. Deploy it as services, not as a Static Site.

## Before deployment

- Push the project to GitHub.
- Create a managed PostgreSQL database.
- Create a Redis/Key Value instance if using background jobs.
- Generate a strong secret locally: `openssl rand -base64 48`.
- Keep `.env` out of GitHub.

## Services

| Service | Type | Root directory | Dockerfile | Notes |
|---|---|---|---|---|
| Web | Web Service | `apps/web` | `Dockerfile` | Set `NEXT_PUBLIC_API_URL` to the public API URL plus `/api` before build. |
| API | Web Service | `apps/api` | `Dockerfile` | Set `DATABASE_URL`, `JWT_SECRET`, `REDIS_URL`, `AI_SERVICE_URL`, `WEB_ORIGIN`. |
| AI | Web Service | `services/ai` | `Dockerfile` | Set `AI_SERVICE_PORT=8205`; configure provider key only if using a real provider. |
| Database | PostgreSQL | — | managed | Use the internal connection string from the same region. |
| Cache | Key Value/Redis | — | managed | Use the private/internal Redis URL. |

## API environment variables

- `NODE_ENV=production`
- `DATABASE_URL` = managed PostgreSQL internal URL
- `JWT_SECRET` = long random secret
- `API_PORT=4205` (or the platform's `PORT`)
- `REDIS_URL` = managed Redis internal URL
- `AI_SERVICE_URL` = deployed AI service URL
- `WEB_ORIGIN` = deployed frontend URL

## Frontend environment variables

- `NEXT_PUBLIC_API_URL` = `https://YOUR-API.onrender.com/api`

This variable is embedded at build time. Save it before triggering a new frontend deploy.

## Deploy order

1. Create PostgreSQL and Redis.
2. Deploy AI service.
3. Deploy API and set its environment variables.
4. Run the Prisma schema sync once using the platform shell: `npx prisma db push` from the API service directory/container. For repeatable production work, replace this with committed Prisma migrations.
5. Deploy the web service with `NEXT_PUBLIC_API_URL` set to the API URL.
6. Open `/signup`, create a test account, sign out, and verify `/login`.
7. Check API health at `/api/health`.

Platform dashboards and plan limits change. Review current pricing and service availability before choosing paid resources. Do not paste secrets into GitHub or screenshots.
