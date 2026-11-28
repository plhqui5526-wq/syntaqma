# Syntaqma — Railway Deployment Readiness Report

**Audit date:** 20 November 2026  
**Repository:** `C:/Users/lenovo/syntaqma`  
**Inspected commit:** `561833e`  
**Verdict:** **Ready with minor changes**

Syntaqma is suitable for Railway, but an unchanged deployment would leave gaps in production API routing, email delivery on Hobby, and proxy-aware request throttling. The existing React/Vite, NestJS and direct-SQL MySQL architecture can remain.

## 1. Scope and verification limits

This was a static, read-only readiness audit. The working tree was clean when inspected. No builds, database connections, migrations, environment changes, cloud resources or deployments were performed.

The local application database having migrations 001–014 applied is user-reported; this audit did not re-query it. Linux builds, Railway networking, email delivery and database restoration remain future deployment checks. Cost figures are estimates, not measured usage or guaranteed charges.

## 2. Recommended architecture

Use **three services in one Railway project and environment**, preferably in the same region:

| Service | Responsibility | Exposure and storage |
| --- | --- | --- |
| Frontend | Caddy serves `apps/web/dist`, provides SPA route fallback and forwards `/api/*` to NestJS | Public HTTPS; no application-data volume |
| Backend | Persistent Node.js process running NestJS | Private networking; no application-data volume |
| MySQL | Application data | Private networking; persistent database volume |

Browser requests should stay on one origin, such as `https://your-site/api/...`. This fits the existing frontend and cookie settings and avoids additional cross-origin authentication configuration.

Railpack supports Bun workspaces and static serving through Caddy. Its generated static configuration supports SPA fallback. A small custom root `Caddyfile` can add the API reverse proxy without a custom Dockerfile. See [Railway monorepo deployments](https://docs.railway.com/deployments/monorepo) and [Railpack Node/static-site support](https://railpack.com/languages/node).

Combining the frontend and API into one NestJS service would reduce the arrangement to two services, including MySQL. However, that requires adding production static serving and carefully separating SPA fallback from API routes. Three services are the simpler fit for this repository's existing separation.

Keep the backend and MySQL private. Railway private networking carries service traffic through encrypted WireGuard tunnels. See [Private networking](https://docs.railway.com/networking/private-networking).

## 3. Findings and minimum required changes

| Priority | Verified finding | Evidence | Smallest practical resolution |
| --- | --- | --- | --- |
| **Required** | The frontend calls relative `/api` URLs. Its current Vite proxy does not configure a production static server. | [request.ts:40](../apps/web/src/shared/api/request.ts#L40), [vite.config.ts:25](../apps/web/vite.config.ts#L25) | Add a small root `Caddyfile`. Route `/api/*` to the private backend **without stripping `/api`**, then serve static files with `index.html` fallback. Preserve cookies, Origin and application headers. No API-client rewrite is needed. |
| **Required on Hobby** | Email verification supports SMTP only. Registration requires mail configuration, and unverified accounts cannot log in. | [mail.service.ts:8](../apps/api/src/auth/mail.service.ts#L8), [auth.service.ts:40](../apps/api/src/auth/auth.service.ts#L40) | Keep Brevo and replace SMTP delivery with its HTTPS transactional API, preserving verification links, timeouts and failure/resend behavior. Alternatively, use Railway Pro and retain SMTP. |
| **Required configuration** | The API requires `DATABASE_URL`; production `WEB_ORIGIN` must use HTTPS. | [database.service.ts:60](../apps/api/src/database/database.service.ts#L60), [auth.config.ts:9](../apps/api/src/auth/auth.config.ts#L9) | Supply Railway environment variables and secrets. Do not copy the local `.env` into the deployment. |
| **Required before public use** | Throttling uses `request.ip`, but the app does not configure trusted proxies. Behind Caddy, different users can share the proxy's address and throttle one another. | [request.guard.ts:33](../apps/api/src/auth/request.guard.ts#L33), [main.ts](../apps/api/src/main.ts) | Configure narrowly scoped proxy trust in `main.ts` and a sanitized forwarded-IP chain through the frontend proxy. Do not blindly trust arbitrary forwarded headers. |
| **Recommended** | The API already reads `PORT` and does not hardcode localhost, but leaves the listening host implicit. | [main.ts:18](../apps/api/src/main.ts#L18) | Make the host explicit: `0.0.0.0` for IPv4, or dual-stack `::` where required by the private-network environment. Verify reachability during deployment. |
| **Recommended** | Startup checks MySQL with `SELECT 1`, but `/` returns introductory text rather than ongoing database readiness. | [database.service.ts:79](../apps/api/src/database/database.service.ts#L79), [app.controller.ts](../apps/api/src/app.controller.ts) | Use `/` for an initial process health check; add a small database-aware readiness endpoint for better failure detection. Keep error logs redacted. |
| **Recommended** | Node/Bun versions are not pinned. The MySQL pool uses mysql2 defaults, including a 10-connection limit. | [root package.json](../package.json), [database.service.ts:66](../apps/api/src/database/database.service.ts#L66) | Pin tested runtime versions; Node 24 is a sensible target. Set an explicit small pool limit if memory or database limits require it. No pool abstraction is needed. |
| **Optional** | Larger paid-AI usage conflicts with the current explicit free-tier gate and conservative quotas. | [groq-feedback.provider.ts:23](../apps/api/src/ai-feedback/groq-feedback.provider.ts#L23), [ai-feedback.service.ts:183](../apps/api/src/ai-feedback/ai-feedback.service.ts#L183) | Review the AI policy only if higher-volume or paid usage is later authorized. This is not required to host the current application. |

Proxy handling should follow the actual trusted deployment chain: [Express behind proxies](https://expressjs.com/en/guide/behind-proxies/). Railway expects the correct interface and `PORT`: [Application failed to respond](https://docs.railway.com/networking/troubleshooting/application-failed-to-respond).

### Email verification

Railway currently permits SMTP **only on Pro and above**. Free, Trial and Hobby require HTTPS email delivery; changing SMTP ports does not bypass this restriction. See [Railway outbound networking and email](https://docs.railway.com/networking/outbound-networking).

Brevo already provides the HTTPS transactional API needed for a small transport-only change: [Send a transactional email](https://developers.brevo.com/docs/send-a-transactional-email). Use a Brevo API key rather than reusing an SMTP key, and retain a verified sender/domain.

The existing registration flow sends mail after committing the pending account. Delivery failures remain recoverable through resend; this behavior should be preserved.

### Authentication, cookies and HTTPS

The current cookie settings are `HttpOnly`, `SameSite=Lax`, `path=/`, and `Secure` when `WEB_ORIGIN` is HTTPS. These suit the recommended same-origin reverse proxy. No cookie-policy or CORS change is necessary for that arrangement. See [session-cookie.ts:30](../apps/api/src/auth/session-cookie.ts#L30).

A separate browser-facing frontend/API origin arrangement would require explicit credentialed CORS and a cookie/site strategy. Merely adding a frontend API URL would not complete that alternative.

## 4. Railway configuration requirements

These are proposed future settings, not changes made during the audit.

| Setting | Frontend service | Backend service |
| --- | --- | --- |
| Build context / Root Directory | Repository root `/` | Repository root `/` |
| Dependency installation | `bun install --frozen-lockfile` | Same |
| Build command | `bun run build:web` | `bun run build:api` |
| Production start | Leave unset: Railpack-generated Caddy start | `node apps/api/dist/main.js` |
| SPA output | `RAILPACK_SPA_OUTPUT_DIR=apps/web/dist` | Not applicable |
| Port | Railway-provided `PORT` | For a simple fixed private upstream, set `PORT=3000` |

Keep the root context because the workspace definition and `bun.lock` live there. Build-time development dependencies must remain available for TypeScript, Vite and Nest CLI. Railpack detects Bun and installs with a frozen lockfile: [Bun support](https://railpack.com/languages/bun).

The existing application scripts are in [root package.json](../package.json), [API package.json](../apps/api/package.json) and [web package.json](../apps/web/package.json). The API's app-local production command is `node dist/main.js`; the table uses its equivalent from the repository root.

Do **not** use `vite preview` as the production frontend server. Vite identifies it as a local preview tool: [Vite static deployment](https://vite.dev/guide/static-deploy.html).

### Environment variables

| Location | Variables and intended use |
| --- | --- |
| Frontend | `RAILPACK_SPA_OUTPUT_DIR=apps/web/dist`; `API_PROXY_TARGET=http://<backend-private-host>:3000`, explicitly consumed by the new Caddy configuration. Today only Vite consumes `API_PROXY_TARGET`. |
| Backend | `NODE_ENV=production`, `PORT`, `DATABASE_URL`, `WEB_ORIGIN=https://<frontend-domain>`, `SESSION_TTL_DAYS`. |
| HTTPS email | Existing `MAIL_FROM` and a proposed `BREVO_API_KEY`. The latter requires the small MailService change. |
| SMTP email on Pro | Existing `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`. |
| Optional AI | `GROQ_API_KEY`, `AI_FEEDBACK_ENABLED`, `AI_FREE_TIER_CONFIRMED`. Enable only under the intended existing policy. |
| Runtime pinning | `RAILPACK_NODE_VERSION` and `RAILPACK_BUN_VERSION`, or equivalent supported package metadata. |

Reference Railway MySQL's **private** connection URL into `DATABASE_URL`; verify its hostname rather than selecting a public connection string accidentally. Railway exposes `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE` and `MYSQL_URL`: [MySQL documentation](https://docs.railway.com/databases/mysql).

Keep database credentials and provider keys backend-only. Never place secrets in `VITE_*` variables. Leave `TEST_DATABASE_URL` and other test-database settings out of production. The local `.env` is ignored by Git; the committed [.env.example](../apps/api/.env.example) is a configuration template.

## 5. MySQL setup, migration and data safety

The migration runner already provides ordered SQL files, checksums, a database lock and unfinished-migration detection. It correctly treats MySQL DDL as non-rollbackable. API startup checks connectivity but **does not apply migrations**. See [migrate.mjs:65](../apps/api/database/migrate.mjs#L65) and [database.service.ts:79](../apps/api/src/database/database.service.ts#L79).

Use an explicitly versioned MySQL 8 image. Prefer a pinned MySQL 8.4 LTS image after a clean compatibility rehearsal; do not accept an unspecified `latest` image. This audit did not execute migrations against that version or Railway.

### Path A — New installation without existing data

1. Create a new, empty Railway database with a persistent volume.
2. Rehearse migrations 001–014 on the chosen MySQL version.
3. Run the existing migration command once inside Railway's private network. From the repository root, its Node equivalent is `node apps/api/database/cli.mjs migrate`.
4. Deliberately seed roles/courses and provision the intended content and initial administrator. Migrations alone do not populate the complete learning website.
5. Check migration status and essential application flows before public access.

Do not attach migration, seed, demo or content-import commands to every application restart. Do not use `demo:local` as a Railway production start command.

### Path B — Transfer the existing installation, only if authorized

1. Produce and verify a consistent backup, including `_SyntaqmaMigration`, historical snapshots and all relationships.
2. Restore into an isolated Railway database, without replacing or modifying the original local database.
3. If the restored database already contains schema 014 and its migration history, validate status/checksums; **do not replay migrations 001–014 over it**.
4. Verify row counts, foreign-key/orphan checks, historical links, `utf8mb4` encoding/collation and UTC behavior before cutover.

**Windows-to-Linux table casing requires an explicit check.** SQL uses identifiers such as `TaiKhoan`, while Windows exports can contain lowercase names. Either match the source's `lower_case_table_names` setting **before initializing** the target database, or map the transfer to the canonical schema names. MySQL prohibits changing that setting after initialization. The source database's setting was not queried in this audit. See [MySQL identifier case sensitivity](https://dev.mysql.com/doc/refman/8.4/en/identifier-case-sensitivity.html).

Do not use baseline as a shortcut for unexplained schema/history differences. Any temporary disabling of foreign-key checks during a future restore must be followed by explicit integrity validation; re-enabling checks alone is not sufficient evidence that existing rows are valid.

### Storage and recovery

Only MySQL needs persistent application-data storage. No runtime dependency on locally written application files was found. Sessions, submissions and AI records are stored through the database layer. The MySQL pool uses UTC, initializes each connection to UTC and defaults to Unicode-capable mysql2 settings.

Schedule daily Railway volume backups, retain an independent logical export, and rehearse restoration. Railway backups are incremental and billed for additional storage. See [Backups and recovery](https://docs.railway.com/volumes/backups).

## 6. AI integration and operational considerations

Groq calls already use outbound HTTPS, a timeout and a backend-only API key. Manual teacher feedback remains available when AI is disabled. See [groq-feedback.provider.ts](../apps/api/src/ai-feedback/groq-feedback.provider.ts).

Current application policy includes:

- 20 AI requests per day globally.
- 10 requests per day per teacher.
- Two requests per teacher/submission.
- A reserved-token budget and an explicit free-tier confirmation gate.

These limits are relevant to a public website's capacity. They should not be silently increased or bypassed as part of deployment. Higher-volume or paid AI requires a separately authorized policy review.

Start with one backend replica. Request throttling is currently process-local; adding replicas would require reconsidering that limit's behavior. Redis, a new queue framework and broader infrastructure changes are unnecessary for the initial deployment.

## 7. Monthly cost estimates

### Official Railway rates

Rates checked on **20 November 2026**:

| Resource or plan | Published rate |
| --- | --- |
| RAM | $10 per GB-month |
| CPU | $20 per vCPU-month |
| Public network egress | $0.05 per GB |
| Volume storage | $0.15 per GB-month |
| Hobby | $5 monthly minimum |
| Pro | $20 monthly minimum |

The subscription fee counts toward usage; it is not added in full on top. For the infrastructure-only examples below, the bill is the greater of the plan minimum and resource usage. See [Railway pricing](https://docs.railway.com/pricing).

### Assumptions and scenarios

The examples assume three services, one backend replica, a single-node database, no high-availability cluster and average—not peak—resource consumption. They are not measurements of this application.

| Monthly assumption | Scenario A: university project/demo | Scenario B: modest public educational website |
| --- | ---: | ---: |
| Combined average RAM | 0.9 GB → $9 | 2.3 GB → $23 |
| Average CPU consumption | 0.05 vCPU → $1 | 0.35 vCPU → $7 |
| Database + incremental backup storage | 3 GB → $0.45 | 15 GB → $2.25 |
| Public network egress | 3 GB → $0.15 | 50 GB → $2.50 |
| Illustrative Railway bill | **$10.60 on Hobby** | **$34.75 on Pro** |
| Practical planning budget | **$10–20/month** | **$25–60/month** |

Scenario A using unchanged SMTP requires Pro and therefore has a **$20/month minimum**. Actual costs can rise with traffic, retained backups, memory usage, replicas or database high availability. Taxes, domains and third-party services are not included.

### Third-party expenses

**Email:** Brevo Free currently includes 300 sends per day, potentially costing **$0** while usage remains within the allowance. Larger volume requires a separate provider budget. See [Brevo Free-plan limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan).

**AI:** Existing free-tier use can remain $0 while eligible and within provider limits. Larger paid usage requires the policy review described above. For scale only, Groq currently lists `openai/gpt-oss-120b` at $0.15 per million input tokens and $0.60 per million output tokens. At 4,000 input + 1,000 output tokens per request, 1,000 paid requests would cost approximately **$1.20**. This is a token-use illustration, not a promise of throughput under the application's current quotas. See [Groq model pricing](https://console.groq.com/docs/models).

### Cost-effective starting configuration

Use **Hobby + HTTPS email + private MySQL** for the demonstration scenario. Use Pro for a more established public deployment or when retaining SMTP is preferable.

Set usage alerts and a sensible spending limit. A hard limit stops workloads when reached, so it must allow normal operation. See [Railway cost control](https://docs.railway.com/pricing/cost-control).

## 8. Short plan for a future implementation session

1. Add the small production Caddy configuration, proxy trust and—if choosing Hobby—HTTPS email transport.
2. Pin runtime versions and verify frontend/API builds once on Linux.
3. Create the three services, configure production variables and keep API/database networking private.
4. Rehearse fresh MySQL migration and restoration; choose either a new installation or explicitly authorized existing-data transfer.
5. Validate email verification, login/logout, SPA deep-link refresh, learning progress, writing submission and teacher feedback. Verify AI only if enabled.
6. Enable backups, health checks and cost alerts before public access.

No source-code changes, Railway resources, migrations or data transfers are authorized by this report itself. Those actions require a future implementation instruction.
