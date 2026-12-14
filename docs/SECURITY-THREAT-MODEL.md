# Security threat model (starter)

| Threat | Control in starter | Required hardening |
|---|---|---|
| Cross-tenant data access | Tenant ID comes from verified JWT and is included in core queries | Add automated adversarial tests for every tenant-owned resource |
| Unauthorized tool call | Tool model includes allow flag; no arbitrary tool executor is exposed | Implement server-side allowlist and outbound host/IP restrictions |
| Prompt injection | Model output treated as untrusted in architecture guidance | Separate instructions/data, sanitize tool arguments, require approvals for sensitive actions |
| Secret exposure | `.env` ignored and `.env.example` uses placeholders | KMS/secret manager, envelope encryption, redacted structured logs |
| Runaway cost/loops | Agent maxSteps field and monthlyLimit field | Enforce token, time, concurrency and monetary budgets transactionally |
| Duplicate execution | Unique tenant/idempotency key schema field | Require idempotency key and implement safe transactional state machine |
| Provider outage | Mock adapter isolates provider contract | Timeouts, bounded retries, circuit breaker and fallback adapter |

Use synthetic data only. This educational starter is not a security or compliance certification.
