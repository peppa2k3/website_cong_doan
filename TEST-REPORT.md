# Review / validation (2026-12-24)

Scope: branch from dev/newui at 9cb15d8, dummy data only. No production data, merge, or deployment.

## Verified
- Node.js 24.24.0; MongoDB 7.0.24 (real disposable local database).
- Backend: `npm test` — 25 tests passed, 0 failed, after upgrading Mongoose to 9.13.6 and driver to 7.9.1. Covers stale role bypass, system admin protections, private/legacy attachments, publish/unpublish, PIN and legacy lookup, dashboard permission boundaries, upload signature/permission, new/legacy HTML sanitization, previous article slug, malformed pagination/search, hierarchy cycles, refresh replay, password/reset/logout session revocation.
- Frontend: Vite 8.4.6 production build passed, React Router 7.18.8, Quill 2.0.3.
- Audit at time of testing: backend production 0 advisories; frontend entire dependency tree 1 low advisory (Quill HTML export). We sanitize exported, previewed and stored HTML; this is a mitigation, not an assertion of zero vulnerability. No high/critical advisories in the reported dependency trees.
- Shell syntax for backup script, source diff whitespace check passed.

## Still required before production
- Test authenticated flows and responsive UI in a browser, especially the Quill editor and document preview.
- Run Compose on staging with existing-data migration, HTTPS/proxy configuration, authenticated MongoDB and restore drill. The local environment cannot certify deployment or backup consistency.
- Add malware scanning for arbitrary uploaded attachments.
- Confirm anonymous feedback policy (current identified submission retained).
- Full SSR/SSG and sitemap, SEO crawl, accessibility audit and performance tuning remain separate improvements. No claim of 100% correctness or zero vulnerabilities.

See [SECURITY-HARDENING.md](SECURITY-HARDENING.md) for migration consequences.
