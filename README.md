# AgentSphere

Multi-tenant AI agent, knowledge and workflow automation platform. This repository is based on the supplied 15-assessment project brief.

## What is implemented in this starter

- Sign up with name, email, organization and password.
- Sign in with email/password; passwords are hashed with bcrypt.
- JWT-protected workspace route and `/api/auth/me` session validation.
- Each registration creates a separate tenant/workspace; user email is globally unique for reliable sign-in.
- PostgreSQL/Prisma data model for tenants, users, agents, prompt versions, tools, documents/chunks, executions, approvals, usage and audit logs.
- Express API, Next.js UI, Python FastAPI service, Redis and Docker Compose.
- Render deployment notes and GitHub Actions CI starter.

Some advanced assessment areas (real provider billing, production-grade vector search, full workflow canvas, refresh-token rotation, email verification and production observability) are documented as follow-on work and must not be represented as completed.

## Local setup (Mac)

1. Install Docker Desktop and start it.
2. Extract the ZIP and open Terminal in the `AgentSphere` folder.
3. Run:

```bash
cp .env.example .env
docker compose up --build -d
docker compose exec api npx prisma db push
```

4. Open the website:

```bash
open http://localhost:3205
```

5. Choose **Create an account**. Use your own email and a password with at least 8 characters. Sign out and sign back in to verify authentication.

### Local URLs

- Web: http://localhost:3205
- API health: http://localhost:4205/api/health
- AI docs: http://localhost:8205/docs

### Useful commands

```bash
docker compose ps
docker compose logs -f api
docker compose logs -f web
docker compose down
```

## GitHub push (new repository)

Create an empty repository on GitHub named `AgentSphere` (do not add a README or license there), then run from this folder:

```bash
git init
git add .
git commit -m "Build AgentSphere SaaS platform"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/AgentSphere.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with your GitHub username. Never commit `.env` or real API keys.

## Deployment notes

The easiest reproducible deployment for this multi-service project is Docker-based. The web app, API, AI service, PostgreSQL and Redis need network connectivity and matching environment variables. Do not deploy the frontend as a Static Site. For a beginner-friendly first public deployment, deploy the Dockerized API and web app as web services and attach a managed PostgreSQL database; add Redis and the AI service as separate services when their features are enabled. Set `JWT_SECRET` to a long random secret and set `DATABASE_URL`, `REDIS_URL`, `AI_SERVICE_URL`, `NEXT_PUBLIC_API_URL`, and allowed frontend origin to the deployed service addresses. Run `npx prisma db push` once against the production database (use Prisma migrations for controlled production releases).

Render free web services may sleep and free database availability/retention can change. A free local Docker setup is not a permanent public URL. See `docs/DEPLOYMENT.md` for the service-by-service checklist.

## Assessment coverage

See `docs/ASSESSMENT-MAP.md` for the 15-assessment mapping, implementation status and evidence checklist.
