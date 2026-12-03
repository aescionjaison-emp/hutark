# HUTARK — BUG FIX REPORT

## Defects Identified and Resolved

### BUG-001 (P2 — Medium): Missing Fallback Image `/assets/products/g1.png`
- **Locations:** `Frontend/src/components/studio/LiveVisualEditor.tsx`, `VisualEditorBridge.tsx`, `StudioWorkspace.tsx`
- **Root Cause:** Default image insertion used `/assets/products/g1.png`, which did not exist under `Frontend/public/`.
- **Fix:** Replaced with `/uploads/images/20241230/1968be56db5f4f93c2d514a82df24944.png`.
- **Status:** FIXED AND RETESTED (`tsc --noEmit` & `next build` passed).

### BUG-002 (P3 — Low): Unwanted External Links & Placeholder `alert()` in Footer and Home Grid
- **Locations:** `Frontend/src/components/layout/Footer.tsx`, `Frontend/src/app/page.tsx`
- **Root Cause:** Residual `maniformer.ai` Data Service link, `alert('Cookie preferences updated.')`, and external `AGILINK` card remained after navigation cleanup.
- **Fix:** Removed Data Service link & `alert()` button from `Footer.tsx`; replaced `AGILINK` card in `page.tsx` with `HUTARK G1` (`/products/G1`).
- **Status:** FIXED AND RETESTED.

### BUG-003 (P2 — Medium): Missing `robots.txt` and `sitemap.xml`
- **Locations:** `Frontend/public/robots.txt`, `Frontend/public/sitemap.xml`
- **Root Cause:** Static export lacked crawler directives to exclude `/admin*` and lacked an XML sitemap.
- **Fix:** Created `robots.txt` (`Disallow: /admin`, `/admin/visual`, `/admin/studio`) and `sitemap.xml` listing all 24 public URLs.
- **Status:** FIXED AND RETESTED (included in `Frontend/out/`).

### BUG-004 (P2 — Medium): `VisualEditorBridge` & `ScrollToTopButton` Scroll/DOM Overhead
- **Locations:** `Frontend/src/components/studio/VisualEditorBridge.tsx`, `Frontend/src/components/shared/ScrollToTopButton.tsx`
- **Root Cause:** `MutationObserver` ran on public pages even with zero overrides, and `elementsFromPoint` ran unthrottled on every scroll event.
- **Fix:** Early-exit in `VisualEditorBridge` when `!isEditMode && !hasOverrides`; `150ms` debounce on interactive locks; `requestAnimationFrame` throttling in `ScrollToTopButton.tsx`.
- **Status:** FIXED AND RETESTED.
