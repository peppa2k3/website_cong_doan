# Security hardening for dev/newui
Base: 9cb15d88385afa1d9138d4c0b5a875532332f2b3. Review this branch before merging.

## Breaking / upgrade notes
- All existing sessions are deliberately invalid after upgrade: sign in again. Login now permits one active session per account; refresh is one-time and password/reset/logout/deactivation revoke tokens. Concurrent refreshes in separate browser tabs can require sign-in again.
- The user CRUD API remains superadmin-only. System superadmins cannot be demoted, deactivated or deleted via normal user CRUD, including concurrent changes. A separately documented, administrator-controlled maintenance process is needed to retire such accounts.
- Newly submitted feedback requires a 6–12 digit PIN (bcrypt hash only). Existing records without a PIN require the submitted employee code; records without either verifier need manual support. The existing identified-submission requirement is preserved; anonymous submission is a **business policy decision** and is not enabled by this branch.
- New document and complaint files are stored in the private volume. The old uploads volume must be kept. Legacy paths are resolved only in authorized file endpoints, and raw /uploads/documents URLs no longer work. Published document files are accessed through /api/public/documents/:id/file; unpublishing/removing revokes access. Old external bookmarks need updating. Previously exposed copies/downloads cannot be revoked retrospectively.
- New image uploads reject SVG and check file signatures; documents/archive/video signatures are checked. Signature checks are not malware scanning or full file parsing. Install malware scanning/quarantine before treating arbitrary user attachments as safe.
- News HTML is allowlist-sanitized on write and read (including older rows). Rich formatting not on the allowlist is stripped. Review representative old articles before deployment.
- Pagination accepts positive integers, max page 10,000, max page size 100; adjust API clients that previously passed limit=0.
- Organization tree writes are serialized **within one API process**; do not scale to multiple API replicas without a database-level transaction/lock design.

## Deployment and migration (do not run on live data without backup + staging)
1. Take and verify a current DB + old uploads backup. Keep existing named volumes; never run compose down -v. If upgrading Mongo 6 to 7, verify the supported upgrade path and FCV first; exercise restore on staging.
2. Fresh Compose: copy root .env.example to .env and backend/.env.example to backend/.env; set distinct root/app/read-only backup users and strong passwords. The app URI must use the app database and app user's authSource (congdoan_portal), backup URI the backup user's database. URL-encode credentials. Set distinct random 32+ character JWT secrets, HTTPS CLIENT_URL, production NODE_ENV. Do not expose DB or backend ports.
3. **Existing unauthenticated Mongo volume**: initialization scripts do not run again. Before enabling authentication, create users in a controlled maintenance window on the isolated database and verify authenticated access with the expected roles. Do not recreate volumes or run the fresh-init script blindly.
4. Bring up staging behind HTTPS, check the proxy hop count (Compose single proxy = 1), run seed with a strong initial SEED_ADMIN_PASSWORD only when no admin exists. Re-run role seed on staging to synchronize defaults. Verify old uploads and permissions before allowing live traffic.
5. Backup job stores DB archive, both file volumes and checksums, with restrictive filesystem permissions. It is not an offsite or encrypted backup. For a consistent DB/files snapshot, quiesce writes. Use `sh scripts/restore.sh <backup-dir> <new-restore-project> <staging-env-file>` for a fresh isolated recovery drill; never restore over production. Check recovered DB and both attachment volumes before migration, encrypt/offsite backups, and restrict access because they contain confidential data.
6. Review proxy health, TLS, and cache policy. A public SPA is not full SSR/SSG SEO; migrate/prerender later if required.

## Tests
On a disposable local MongoDB (never a production server):
```sh
cd backend && npm ci && TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test
cd ../frontend && npm ci && npm run build
```
Tests create and drop an isolated random database, use dummy identities/files and validate actual HTTP access. CI runs both checks. Test Docker/production migration and restore in staging before public deployment. Node 24 is required (Mongoose 9, Vite 8). See [Mongoose 9 migration guide](https://mongoosejs.com/docs/migrating_to_9.html).
