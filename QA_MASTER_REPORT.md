# HUTARK — QA MASTER REPORT

- **Audit Date:** 2026-12-03
- **Branch:** `qa-audit-2026-12-03`
- **Public URL:** https://hutark-1f8a5.web.app/
- **Admin URLs:** https://hutark-1f8a5.web.app/admin (Manual CMS) | https://hutark-1f8a5.web.app/admin/visual (Live Visual Editor) | https://hutark-1f8a5.web.app/admin/studio (Studio)

## 1. Executive Summary & Honesty Statement
All 28 live routes on `https://hutark-1f8a5.web.app/` returned HTTP `200 OK`, TypeScript (`npx tsc --noEmit`) passed with 0 errors, and the Next.js 14 static export (`npm run build`) succeeded with `54/54` static pages.

Interactive headless/GUI browser execution (Playwright, Chrome DevTools MCP, Lighthouse, and axe-core) was **BLOCKED / NOT TESTED** in this session because `playwright` is not installed in `Frontend/package.json` and Chrome remote debugging (`DevToolsActivePort`) was not active on the host. Those interactive UI, animation, cross-browser, and Lighthouse metrics are explicitly recorded as `BLOCKED` / `NOT TESTED` below.

## 2. Inventory & Metrics
- **Total Discovered App Routes (`page.tsx`):** 13 route files generating 54 static export pages (including all 14 robot product detail pages + lowercase aliases and 3 news detail pages).
- **Total Live HTTP Route Checks Executed:** 28
- **Passed Live HTTP Checks:** 28 (`200 OK`)
- **Failed Live HTTP Checks:** 0
- **TypeScript (`tsc --noEmit`):** PASS (0 errors)
- **ESLint (`npm run lint`):** NOT IMPLEMENTED (no `.eslintrc` configured; `next lint` prompts interactively)
- **Production Build (`npm run build`):** PASS (`54/54` static pages)
- **Bugs Discovered & Fixed Across QA Sessions:**
  - `Footer.tsx`: Removed external `maniformer.ai` Data Service link and fake `alert()` Cookie Settings button.
  - `page.tsx`: Replaced external `AGILINK` card with `HUTARK G1` (`/products/G1`).
  - `LiveVisualEditor.tsx`, `VisualEditorBridge.tsx`, `StudioWorkspace.tsx`: Replaced nonexistent `/assets/products/g1.png` fallback path with `/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png`.
  - `VisualEditorBridge.tsx`: Added `MutationObserver` skip on public routes without overrides, 150ms debounce on interactive locks, IndexedDB + quota-safe `localStorage` fallback, `srcset` clearing, `<video>`/`<iframe>` selection & replacement.
  - `ScrollToTopButton.tsx`: Added `requestAnimationFrame` throttling for background-luminance contrast switching.
  - `Frontend/public/robots.txt` & `Frontend/public/sitemap.xml`: Added SEO crawl directives (disallowing `/admin*`) and XML sitemap covering all 24 public URLs.

## 3. Remaining Risks & Deployment Recommendation
- **Remaining Risks:**
  1. Client-side `adminAuth` and browser-local storage (`localStorage` + `IndexedDB`) mean admin visual overrides and inquiries are per-browser until connected to Firestore/Firebase Auth backend endpoints.
  2. Live Chrome DevTools / Playwright E2E interaction tests, Lighthouse, and axe-core audits should be run once Chrome remote debugging or Playwright is installed before final sign-off.
- **Deployment Recommendation:** Static export and code checks are **READY** on `qa-audit-2026-12-03` (`robots.txt` and `sitemap.xml` added locally awaiting user-approved merge/deploy).
