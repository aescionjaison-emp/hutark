# HUTARK — TEST CASES

| Test ID | Module | Feature | Expected Result | Actual Result | Status | Severity | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-001 | Build | TypeScript (`npx tsc --noEmit`) | 0 type errors | 0 errors | PASS | P0 | `Frontend` CLI output |
| TC-002 | Build | Static Export (`npm run build`) | All 54 static pages build cleanly | 54/54 static pages built | PASS | P0 | `Frontend` CLI output |
| TC-003 | Build | ESLint (`npm run lint`) | Non-interactive lint pass | Prompts for ESLint setup | NOT IMPLEMENTED | P3 | `next lint` output |
| TC-004 | Routing | Public routes HTTP 200 (`/`, `/products`, `/about`, `/technology`, `/rd`, `/contact`, `/news`, `/p`) | HTTP 200 on all | All 8 returned `200` | PASS | P0 | PowerShell `Invoke-WebRequest` |
| TC-005 | Routing | All 14 Product routes HTTP 200 | HTTP 200 on all 14 | All 14 returned `200` | PASS | P0 | PowerShell `Invoke-WebRequest` |
| TC-006 | Routing | News & Admin routes (`/news/*`, `/admin`, `/admin/visual`, `/admin/studio`) | HTTP 200 on all | All 6 returned `200` | PASS | P1 | PowerShell `Invoke-WebRequest` |
| TC-007 | Assets | Fallback media path in Visual Editor & Studio | Valid local image path | Fixed `/assets/products/g1.png` -> `/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png` | FIXED AND RETESTED | P2 | Asset audit script + build |
| TC-008 | Footer | External Data Service & Cookie alert | No unwanted external link or `alert()` | Removed from `Footer.tsx` | FIXED AND RETESTED | P3 | `Footer.tsx` + build |
| TC-009 | SEO | `robots.txt` & `sitemap.xml` | Disallow `/admin*`, list public URLs | Added `Frontend/public/robots.txt` & `sitemap.xml` | FIXED AND RETESTED | P2 | Files created + build |
| TC-010 | Browser E2E | Interactive DOM clicks, Buy Now modal, Visual drag/drop, Admin login | Full interactive browser verification | Chrome DevTools MCP & Playwright unavailable | BLOCKED | P1 | `DevToolsActivePort` missing |
| TC-011 | Visual/Manual | Cross-browser (Chromium, Firefox, WebKit) | Tested across 3 engines | Playwright not installed | NOT TESTED | P2 | `npx playwright` missing |
| TC-012 | Performance | Lighthouse / axe-core scores | Measured LCP, CLS, INP, a11y | Browser runner unavailable | BLOCKED | P2 | Chrome DevTools unavailable |
