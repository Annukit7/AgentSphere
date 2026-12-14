# AgentSphere architecture

```mermaid
flowchart LR
  U[Browser / Next.js] -->|JWT REST| API[Express API]
  API --> DB[(PostgreSQL)]
  API --> R[(Redis / BullMQ)]
  API --> AI[FastAPI AI service]
  AI --> MP[Model provider adapter]
  AI --> KS[Chunking / retrieval adapter]
  API --> AP[Human approval queue]
```

## Ownership
- Express + PostgreSQL own tenants, users, agents, prompt versions, tool permissions, executions, approvals, usage events, and audit records.
- FastAPI owns bounded document parsing/chunking and model-gateway adapter behavior. It does not own tenant identities or authoritative business records.
- Redis is ephemeral cache/queue infrastructure; PostgreSQL remains the system of record.

## Tenant isolation
Every tenant-owned query is filtered by the authenticated `tenantId`. Never accept tenant IDs from request bodies as authorization evidence. Tool execution must resolve a tenant-scoped allowlisted tool server-side. Store provider secrets in a production secret manager, never in prompt text or logs.
