# 15-assessment implementation map

Status labels are intentionally honest: **Implemented**, **Starter**, or **Planned**. Do not claim a planned/mock integration as production complete.

| # | Assessment | Current status | Evidence / next work |
|---|---|---|---|
| 01 | AI SaaS frontend | Starter | Next.js workspace dashboard; expand agent editor, prompt editor, workflow builder and upload UI. |
| 02 | AI platform backend | Starter | Express health, auth, agent, execution and approval route foundations; finish CRUD and validation coverage. |
| 03 | AI data architecture | Starter | Prisma tenant/user/agent/prompt/tool/document/chunk/execution/approval/usage/audit schema. |
| 04 | AI platform security | Starter | Password hashing, JWT auth, tenant claim, role middleware; add encryption/key rotation and security test suite. |
| 05 | Python document pipeline | Starter | FastAPI service foundation; complete PDF/DOCX/TXT extraction, chunking, embeddings and re-indexing. |
| 06 | FastAPI model gateway | Starter | FastAPI service foundation; add real adapters, streaming, timeout/retry/fallback and usage metering. |
| 07 | Agent orchestration engine | Planned | Persisted step runner, cancellation, bounded loops and idempotent tools. |
| 08 | AI provider integrations | Planned | Add one real provider and one mock adapter; configure secrets only in deployment environment. |
| 09 | Docker AI infrastructure | Starter | Docker Compose for web, API, AI, PostgreSQL and Redis; add worker service and resource limits. |
| 10 | Git and prompt version governance | Starter | PromptVersion schema; add compare/review/publish and immutable release snapshots. |
| 11 | AI CI/CD and evaluations | Starter | GitHub Actions baseline; add prompt regression datasets, security scans and deployment approvals. |
| 12 | AI safety and reliability testing | Planned | Add tenant-isolation, prompt-injection, outage, retry, cost-cap and runaway-loop tests. |
| 13 | AI API documentation | Starter | API routes exist; add complete OpenAPI and Postman collection. |
| 14 | AI SaaS deployment | Starter | Docker deployment notes; deploy and verify all services, TLS, secrets and backups. |
| 15 | AI incident simulation | Planned | Add reproducible incident runbooks, synthetic data and RCA/regression evidence. |

## Authentication acceptance checklist

- [x] Register validates name, email, organization and password.
- [x] Passwords are bcrypt-hashed (cost factor 12).
- [x] Registration creates a new tenant and owner user in one database transaction.
- [x] Duplicate email is rejected.
- [x] Login checks the password hash and returns a signed JWT.
- [x] Dashboard requires a valid JWT and redirects unauthenticated users to `/login`.
- [x] Sign out clears the browser token.
- [ ] Add refresh-token rotation, email verification, password reset and rate limiting before production use.
