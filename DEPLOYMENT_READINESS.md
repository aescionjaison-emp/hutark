# HUTARK — DEPLOYMENT READINESS

## Build & Config Verification
- **Firebase Hosting (`firebase.json`):** `site: "hutark-1f8a5"`, `public: "Frontend/out"`, `cleanUrls: true`, `trailingSlash: false`.
- **TypeScript (`npx tsc --noEmit`):** PASS (0 errors).
- **Production Build (`npm run build`):** PASS (`54/54` static pages).
- **SEO Files:** `Frontend/public/robots.txt` and `Frontend/public/sitemap.xml` created on branch `qa-audit-2026-12-03`.
- **Git Branches:**
  - `qa-audit-2026-12-03`: Current QA branch with `robots.txt`, `sitemap.xml`, and the 8 QA reports.
  - `main`: Deployed production commit `4019a58`.
  - `studio-checkpoint-backup`: Pre-Studio clean rollback checkpoint.

## Startup & Rollback Instructions
- **Local Verification:**
  ```bash
  cd Frontend
  npm install
  npx tsc --noEmit
  npm run build
  ```
- **Rollback:**
  ```bash
  git checkout studio-checkpoint-backup   # or git revert <commit> on main
  ```
- **Production Deployment Approval:** Per QA instructions, changes on `qa-audit-2026-12-03` have **not** been pushed to `main` or deployed to production without your authorization.
