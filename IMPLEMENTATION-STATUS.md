# Implementation status — 16 November 2026

## Implemented and checked

- Default administrator login and JWT signing secrets removed; environment configuration required.
- Passwords use PBKDF2-SHA256, 600,000 iterations and unique salts. Legacy hashes are rejected.
- Database uses DATABASE_URL and initializes lazily for builds.
- Authentication, contact and CRM file fallbacks removed. Project/invoice failures return errors.
- Contact submission and CRM lead creation are transactional.
- Online payment endpoint fails closed; payment controls disabled at the user's request.
- Client project reads are scoped to the session owner and no longer return demo invoices.
- Admin users and CRM handlers enforce authorization directly.
- Project, invoice and lead input validation strengthened; invoice IDs use UUIDs.
- Invoice amounts use a decimal schema with a reviewed-deployment SQL script provided.
- User content is HTML-escaped in email; failed deliveries are visible in logs.
- Proxy convention updated; origin checks added; local limiter bounded and IP header trust explicit.
- Environment file removed from the current Git index and ignored without deleting the local file.
- Speech recognition types, cleanup and lint errors repaired; API output validated.
- Portal outages have an error/retry state.
- Homepage includes independently described public GitHub projects: PayUp, TypeSlayer and CalMed.
- Unsupported numerical claims removed from the service-page summary rows; shared focus, skip navigation and reduced-motion support added.
- Setup, provisioning and recovery caveats documented in README.md; security regression checks added.

## Deployment work still required

- Rotate any previously exposed credentials and review Git history. Local changes cannot revoke external secrets.
- Back up and reconcile actual financial records before applying scripts/invoice-decimal.sql to the intended database. No database upgrade or production data rewrite was performed.
- Recover existing accounts with legacy hashes before rollout. A full self-service password reset and session management feature remains to be built.
- Configure and test email delivery and shared production rate limiting at the hosting gateway. The local limiter alone is not sufficient for distributed hosting.
- Import any legitimate legacy JSON fallback records into durable storage through a reviewed recovery process.
- Full browser, keyboard, responsive and live integration testing remain outstanding.

## Remaining feature backlog

- Authenticated client deliverables, approvals and a timestamped update history.
- Inquiry attachments with private object storage, size/type validation and lifecycle management.
- CRM lead ownership and dated follow-up reminders (search/filtering already exist).
- Account recovery, per-session revocation and optional MFA.
- Consent-based analytics with an agreed provider and retention policy.
- Content management if non-developers need editorial access.
- Verified screenshots and measured outcomes for portfolio case studies; only README-supported descriptions are published locally today.

Online payments are intentionally disabled, per the user's explicit choice. No website deployment or GitHub push was performed.
