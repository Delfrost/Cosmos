# Kestro project audit

## 1 December 2026 dark redesign

- Rebuilt the public site using dark surfaces, oversized type and original environment and product imagery. Four service links use full-width Liquid Glass banners over their artwork. The previous photograph of a physical glass object was removed.
- Apple’s product pages informed the large editorial imagery and restrained controls. Its Liquid Glass guidance informed the separation of the translucent controls and their readable text from the image below. [MacBook Pro](https://www.apple.com/macbook-pro/) · [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/materials)
- The SVG filter uses the existing rounded-edge displacement texture with a stronger displacement scale and a light blur. WebKit paints the scene pixels through the same texture where SVG backdrop filters are unreliable. Reduced transparency gives the controls opaque backgrounds. Motion is limited to the opening copy and interaction feedback, with reduced motion respected.
- The Ponytail pass reused the existing navigation, contact dialog, service routes and displacement texture. It replaced the former hero-only refraction component with a shared lens and introduced no package dependencies.

## 30 November 2026 refresh

- Applied Unslop across the public pages, sign-in screens, admin and portal. The public site uses mineral neutrals, solid blue actions, one interface typeface, restrained motion and the studio’s existing Kestro branding. Removed CSS and canvas gradients, unused 3D demos, unsupported claims and the inactive payment interface.
- The liquid glass uses a displacement texture based on a rounded glass edge with refractive index 1.48. The SVG filter bends the live backdrop in Chromium. WebKit uses a local canvas to refract the actual homepage photograph beneath the hero controls and light frost for the navigation. Reduced-transparency preferences make the controls opaque.
- Upgraded the runtime framework and security-sensitive packages and removed unused dependencies. The complete npm audit reported zero advisories, including development dependencies.
- Restricted administrative pages and APIs using server-side authorization and current database roles. Added bounded JSON parsing, private API caching, request-origin checks, safer headers and validation for project links from older records. Invoice amounts retain decimal precision, and the unsupported payment endpoint remains closed.
- Rotated the ignored local signing key. The application rejects the signing and database credentials found in repository history. Prisma also rejects the historical database password. The old database URL has been cleared from the local environment. The public default branch still pointed at the commit containing the environment file when checked. Exact historical credential matches were confined to the environment file and the old signing-key default in the auth module. The nonignored worktree contained none of those values. The PostgreSQL password needs rotation on the intended instance before reuse. Any live deployment using a historical signing key also needs rotation. The historical Resend field was blank, and the reachable revisions contained no matches for Resend key syntax.

Verified the production build, lint, TypeScript and security regression checks. Chromium covered all 11 public and sign-in routes at five widths, and the five authenticated routes at mobile and desktop widths. Pixel comparisons verified Chromium backdrop displacement and WebKit’s hero refraction at desktop and mobile widths. A disposable PostgreSQL instance verified inquiry and CRM writes, registration, project creation, invoicing, owner isolation, administrator role revocation and logout. External email delivery stayed disabled during testing.

The November 16 review below describes the original state. The [implementation status](IMPLEMENTATION-STATUS.md) also records earlier work and operational dependencies.

## Original review


Reviewed 16 November 2026. This is a source review and limited build/lint check, not a penetration test or production verification. Existing uncommitted work was present. Issues below describe current code, including work already in progress.

## Fix before production

1. **Payment integrity and ownership** — `src/app/api/portal/pay/route.ts` updates an invoice by ID for any signed-in user, marks it paid without a payment provider, and returns a successful simulated receipt even if the database fails. Disable the payment flow until a real provider, invoice ownership check, verified webhook, idempotency and failure handling are implemented. Reconcile any invoices already marked paid through this endpoint.
2. **Authentication secrets and passwords** — `src/lib/auth.ts` has a known default JWT signing secret and uses a fast SHA-256 password hash with a shared salt. `src/app/api/auth/route.ts` also has default admin credentials. Require configured secrets, remove default credentials, use a password-specific adaptive hash with unique salts, and plan migration for existing passwords and sessions.
3. **Tracked environment file and credentials** — `.env` is tracked by Git, and `src/lib/db.ts` contains a hard-coded database password. Review repository history and deployment exposure, remove secrets from version control with a deliberate migration, and rotate any credentials that have been exposed. Simply adding an ignore rule does not untrack a file.
4. **Database configuration is ignored** — `src/lib/db.ts` reads `DATABASE_URL` but creates the pool from hard-coded localhost settings instead. Configure the pool using the deployment connection string and fail clearly if it is missing.
5. **Success responses can conceal lost data** — `src/app/api/admin/projects/route.ts` reports successful project and invoice writes after database errors; `src/app/api/contact/route.ts` can report success even when its fallback write fails. Contact and CRM writes are also not transactional. Return an error when persistence fails, make related writes atomic, and provide reliable operational alerting.
6. **Demo data in real client accounts** — `src/app/api/portal/projects/route.ts` returns fabricated projects and invoices both for empty accounts and database failures. Return an honest empty state or error; isolate demo data behind an explicit demo experience.
7. **Unreliable local fallback storage** — authentication and logbook routes store personal data in local JSON files. These files can be lost on deployment, diverge between instances and race on concurrent writes. Use a durable database and a recovery procedure instead.
8. **Abuse protection** — `src/middleware.ts` uses a process-local map, trusts forwarded IP headers and has no eviction. It is not a reliable distributed or login-specific rate limit. Use a trusted proxy configuration and shared throttling, with stricter login controls.
9. **Email injection and delivery** — `src/lib/email.ts` interpolates unescaped user content into HTML. Escape all user-supplied text; monitor delivery failures rather than silently treating skipped or failed messages as delivered.
10. **Financial representation** — `prisma/schema.prisma` stores invoice amounts as floating point, and invoice numbers use a small random range in `src/app/api/admin/projects/route.ts`. Use decimal or integer minor units and a collision-safe numbering strategy; validate amounts and dates server-side.

## Quality and product fixes

11. **Validation and error states** — admin project actions accept mostly unvalidated input, and several routes hide database errors. Add schemas at each write boundary, reject invalid transitions and give users actionable errors.
12. **Marketing evidence** — other service pages, footer and metadata should be reviewed for unsupported claims, guarantees, project examples and client references. The old homepage included explicitly labelled mock projects displayed as real work, partner names, a testimonial and performance claims; these were removed from the redesigned homepage pending verification.
13. **Accessibility and consistency** — the public service pages and admin/portal screens still use the original visual treatment and need keyboard, mobile, contrast, reduced-motion and form-label testing. The homepage FAQ now uses native disclosures with keyboard support and visible focus styling.
14. **Quality gates** — the full `npm run lint` reported 16 errors and 49 warnings before the homepage rewrite, including explicit `any`, a JSX comment and CommonJS imports. Add meaningful tests for authentication, permissions, payment state, database failure and contact submissions, then run lint and build in CI.
15. **Setup documentation** — `README.md` is the default Next.js template; document configuration without secrets, database migrations, deployment, supported workflows and demo boundaries. `src/middleware.ts` also uses a Next.js convention the build reports as deprecated.
16. **Operational visibility** — email send results are ignored and multiple catch blocks turn outages into empty results or fallbacks. Add structured, privacy-conscious logs, health monitoring and alerts, and distinguish empty data from service failure.

## Feature opportunities, after the foundations

- Verified case studies with real outcomes, screenshots, client permission and a clear link to the relevant service.
- A project inquiry flow with a clear brief, attachment support and an accessible confirmation state.
- A client portal with real milestones, deliverables, approvals and a history of updates.
- Secure invoice viewing and downloadable receipts backed by a real payment provider and verified settlement events.
- CRM follow-up reminders, lead ownership and search/filtering, once durable data and access controls are in place.
- Role management, account recovery, session revocation and optional multi-factor authentication.
- Consent-based analytics and conversion tracking to learn which service pages and inquiries work.
- Content management for case studies and service pages, only if non-developers need to update them regularly.

## Graph coverage

Graphify's full deep semantic extraction could not run because no supported LLM API key was available. A local code-only graph was generated instead. Graphify reported 307 nodes and 520 edges after the redesign; it skipped documentation and images, CSS, the Prisma schema, and the sensitive `.env` file. The graph is therefore useful for code navigation but is not a complete graph of the whole project. Once a supported backend is configured, run `graphify extract . --mode deep` and review its coverage and skipped-file report.
