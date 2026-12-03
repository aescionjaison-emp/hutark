# HUTARK — PERFORMANCE REPORT

## Build Bundle Sizes (Observed `next build` Output)
- **Shared First Load JS:** `87.4 kB` (`chunks/117` `31.8 kB`, `chunks/fd9d1056` `53.6 kB`, other `1.96 kB`)
- **Home (`/`):** `5.34 kB` / `160 kB` First Load JS
- **Products (`/products`):** `4.9 kB` / `179 kB` First Load JS
- **Product Detail (`/products/[id]`):** `16.5 kB` / `191 kB` First Load JS
- **About (`/about`):** `19.4 kB` / `158 kB` First Load JS
- **Contact (`/contact`):** `8.05 kB` / `148 kB` First Load JS
- **Admin (`/admin`):** `21.7 kB` / `184 kB` First Load JS
- **Visual Editor (`/admin/visual`):** `10.9 kB` / `136 kB` First Load JS

## Optimizations Implemented
1. `VisualEditorBridge.tsx`: Zero DOM scan / `MutationObserver` overhead on normal public visits when no published overrides exist for the route.
2. `ScrollToTopButton.tsx`: `requestAnimationFrame` throttling on `scroll` and `resize` handlers for `elementsFromPoint` luminance detection.

## Lighthouse / Core Web Vitals
- **LCP / CLS / INP / Lighthouse Score:** `BLOCKED` (Chrome DevTools / Lighthouse CLI browser connection unavailable in this environment).
