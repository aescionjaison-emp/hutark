# HUTARK — RESPONSIVE TEST REPORT

## Implemented Responsive Architecture
- **Buy Now Robot Section (`ProductRobotPurchaseSection.tsx`):**
  - Mobile (`< 640px`): `h-[64svh]` (`min-h-[420px]`), true 16:9 stage `calc(max(420px, 64svh) * (16 / 9))` at `left: 58%`, button scale `0.64x`.
  - Tablet (`640px–1023px`): `h-[78svh]`, true 16:9 stage `calc(78svh * (16 / 9))` at `left: 53%`, button scale `0.84x`.
  - Desktop (`>= 1024px`): `h-screen` (`100svh`), true 16:9 stage at `left: 50%`, button scale `1.0x`.
- **About Us Page (`about/page.tsx`):**
  - **Who We Are → Mission & Vision → Our Values:** Responsive sticky horizontal scroll track across all viewports (Mobile, Tablet, Desktop).
  - **Leadership:** Responsive 2-column split (`grid-cols-1 md:grid-cols-12`), stacked on mobile, side-by-side on `md:`+.
  - **Opening Roles:** Uniform `px-4` padding with `flex-1 min-w-0` and `data-hutark-no-drag="true"`.
- **Visual Editor (`LiveVisualEditor.tsx`):** Device preview switcher (`Desktop 100%`, `Laptop 1200px`, `Tablet 768px`, `Mobile 390px`) and Mobile-only X/Y/Hide overrides.

## Automated Viewport Matrix Execution Status
- Browser-automated screenshot/overflow checks across `320x568`, `360x800`, `375x812`, `390x844`, `414x896`, `768x1024`, `820x1180`, `1024x768`, `1280x720`, `1366x768`, `1440x900`, `1920x1080`, `2560x1440`: `BLOCKED` / `NOT TESTED` (Chrome DevTools MCP & Playwright unavailable in this environment).
