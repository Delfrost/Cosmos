# Kestro Studios

Next.js agency website, lead logbook and client project portal.

## Local setup

1. Install Node.js 20.19+ or 22.13+ and run `npm ci`.
2. Copy `.env.example` to `.env`; supply your PostgreSQL URL and a signing key generated from at least 32 random bytes.
3. Run `npx prisma generate`. For a new database, review the schema and run `npx prisma db push`. For an existing database, back it up and review `scripts/invoice-decimal.sql` before applying the monetary type change.
4. Provision an administrator explicitly using `prisma/seed.ts` with ADMIN_EMAIL and a unique ADMIN_PASSWORD (12+ characters). The seed refuses to overwrite an existing account. It never creates demo invoices.
5. Run `npm run dev`.

## Verification

Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. The security checks exercise password hashing and authorization/error behavior using isolated route dependencies; they do not connect to a real database or send email.

## Deployment and recovery

Use a durable PostgreSQL database. Filesystem fallback data is no longer read or written. Before upgrading, inspect and securely import any legitimate `prisma/*_fallback.json` records into the database; retain a protected backup until reconciled. Never commit personal data or credentials.

Rotate any secrets previously committed to version control. Removing a file from the current Git index does not remove history or revoke secrets. Existing SHA-256 password hashes are rejected; provision or reset passwords through a controlled administrator recovery process before rollout. Changing JWT_SECRET invalidates existing sessions.

Contact submissions and CRM entries commit together. A persistence failure returns an error. Email delivery failures are logged while the saved inquiry remains available. Configure RESEND_API_KEY, FROM_EMAIL and NOTIFY_EMAIL and verify your sending domain before relying on email.

Online payment is deliberately disabled. Invoice settlement needs a real payment provider and verified webhook before it can be enabled. Reconcile any old simulated payments against actual bank records.

Configure shared rate limiting at the hosting gateway. The local write limiter is per process. Set APP_ORIGIN to the public HTTPS origin behind a reverse proxy. Enable TRUST_PROXY_HEADERS only if the gateway replaces X-Real-IP and the application server is unreachable directly. The application rejects previously committed signing and database credentials. The Prisma CLI also rejects the historical database password.

## Graph navigation

Run `graphify update .` after code changes. Open `graphify-out/graph.html` for the interactive graph. Semantic extraction requires a supported LLM backend; CSS and the Prisma schema require separate review because the current extractor skips them.

## Portfolio sources

Homepage project descriptions are based on public project documentation for [PayUp](https://github.com/Delfrost/PayUp), [TypeSlayer](https://github.com/Delfrost/TypeSlayer) and [CalMed](https://github.com/Delfrost/Calmed). These are presented as independent projects without client or production-outcome claims.

The design review used Unslop by [Damir Sokolovsky](https://heydamir.design/unslop), CC BY 4.0.
