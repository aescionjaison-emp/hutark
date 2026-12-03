# HUTARK — SECURITY REVIEW REPORT

## Findings

### 1. Client-Side Admin Authentication (`Frontend/src/services/adminAuth.ts`) — P1 Architectural Note
- **Observation:** Because `Frontend/next.config.mjs` uses static export (`output: 'export'`) on Firebase Hosting, `adminAuth` validates credentials and session state client-side via `localStorage` (`hutark_admin_session`).
- **Impact:** Anyone inspecting client bundles or setting `localStorage` could view the `/admin` UI locally in their own browser (though it cannot mutate shared server/production data without a backend).
- **Recommendation:** Migrate admin authentication to **Firebase Authentication** and back `siteContentStore`, `productStore`, `inquiryStore`, and `visualOverrideStore` with **Cloud Firestore + Firebase Security Rules** (`request.auth != null && request.auth.token.admin == true`).

### 2. Search Engine Indexing Protection (`Frontend/public/robots.txt`)
- **Status:** Added `Disallow: /admin`, `/admin/visual`, `/admin/studio` to `robots.txt` (noting `robots.txt` is crawler guidance, not access control).

### 3. Firebase Client Config (`Frontend/src/lib/firebase.ts`)
- **Status:** Standard public Firebase Web SDK config (`apiKey`, `projectId: "hutark-1f8a5"`, `measurementId`). No private service-account keys or server secrets are exposed in `Frontend/src/`.

### 4. XSS / Script Execution in Visual Editor
- **Status:** `VisualEditorBridge.tsx` updates `textContent` (never `innerHTML` or `eval`), preventing arbitrary HTML/JS injection through inline text edits.
