# Mobile Web Resilience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Keep the Iglesia Jerusalén website usable on mobile when startup modules or the 3D welcome fail, and replace blank waits with visible recovery states.

**Architecture:** Keep the existing Vite/React app and its `GlobalErrorBoundary`. Add a lightweight accessible fallback for the top-level lazy-loading boundary and static boot markup for cases where the entry module never starts. Configure the existing `RouteErrorBoundary` as the root router error element because React Router catches route-render failures before the outer global boundary. Contain failures in the optional 3D welcome, show the existing church image while it loads or when it fails, and keep the main site reachable. Let Vite production preload errors reach these boundaries; allow at most one persisted asset refresh per failed lazy import in a tab, without time expiry or reset by unrelated imports, then leave an explicit recovery screen.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, Vitest, Playwright, Three.js.

**Spec:** The user's request in this conversation; there is no separate specification file.

## Findings

- `src/App.tsx` places the route and several lazy global features under a top-level `Suspense fallback={null}`. A pending optional import can therefore hide the route instead of showing a loading state.
- `ChurchWelcome3D.tsx` also uses `Suspense fallback={null}`. `ChurchStage3D.tsx` handles WebGL construction and GLB-load errors, but a rejected lazy import has no local boundary.
- I could not reproduce the reported failure on the live site in this session: at a 390×844 viewport, the public page rendered with no console errors. The implementation will therefore cover the concrete failure paths found in code; it cannot claim to reproduce the user's original device incident.
- The current checkout is on `main`, 49 commits behind `origin/main`, with 119 pre-existing changed or untracked paths. This plan is the only file added so far; preserve those existing changes during execution.
- A production build initially reloaded the document unconditionally on `vite:preloadError`, bypassing local recovery. Vite's official build guide confirms that the import error propagates when no listener prevents its default behavior, so route and component boundaries can render their existing alternatives.
- `lazyWithRetry` also removed its session retry marker immediately after scheduling a document navigation, so a persistently missing route chunk could reload repeatedly. Keep a per-import attempt consumed across navigations and elapsed time; clear it only when that same import succeeds.

### 🎨 design_plan

- **Estilo visual:** estado de carga sobrio y coherente con la identidad institucional existente.
- **Layout:** contenido centrado con `min-h-screen` y ancho breve; mantiene flujo natural en móvil y no recorta texto.
- **Paleta:** azul institucional `#1E3A8A`, superficies claras/oscuras existentes y texto con contraste legible.
- **Tipografía:** reutilizar las fuentes del sitio; no añadir fuentes.
- **Movimiento:** sin animación necesaria; el mensaje se mantiene claro con `prefers-reduced-motion`.
- **Integración 3D:** la escena es opcional; la imagen de fachada existente ocupa su lugar si no carga.
- **Accesibilidad:** `role="status"`, mensaje en español, recarga accesible y texto alternativo para la imagen.

## Global Constraints

- `Framework: Vite + React + Supabase.`
- `Tipado: TypeScript estricto sin any.`
- Preserve the existing church model and `/images/church-welcome-fallback.webp`; do not regenerate or replace the model.
- Do not add a UI dependency or redesign the home page for this reliability fix.
- Keep the main public page usable if the 3D module, WebGL context, or GLB request fails.
- Keep changes out of `LOCAL/`; it is excluded from Git and its originals remain local.
- The user authorized deployment and Supabase changelog publication on 2026-12-12; see Release Verification below.

## Review Focus

- The entry script is blocked or unavailable; the user still sees a readable boot message and a reload link instead of an empty page. Test in Task 1 by aborting `/src/main.tsx` in Playwright.
- A global lazy module is delayed; the user sees an accessible loading state and the home page appears when the module resolves. Test in Task 1 by delaying `GlobalContextMenu.tsx`.
- A global lazy module rejects; the root router error boundary displays its recovery UI instead of leaving the root blank. Test in Task 1 by aborting `GlobalContextMenu.tsx`.
- The 3D module, WebGL context, or GLB fails; the static church image appears and the user can continue into the site. Test each failure in Task 2.
- A production hashed route chunk fails; it gets one asset refresh and then a visible recovery screen without a reload loop, even when the failure takes more than 60 seconds. A failed optional 3D chunk keeps the image and page in place. Test blocked `Home-*.js` and `ChurchStage3D-*.js` chunks in Task 3 against `vite preview`.
- The delayed loading state announces the longer wait and remains outside a permanently busy subtree.
- Mobile widths and reduced-motion settings remain usable without requiring WebGL; test 320 px and 390 px viewports, no horizontal overflow, and the existing mobile 3D opt-out in Task 2.

---

### Task 1: Visible startup and lazy-loading recovery

**Files:**
- Create: `src/components/common/AppLoadingFallback.tsx`
- Create: `src/components/common/AppLoadingFallback.test.tsx`
- Create: `e2e/site-startup-resilience.spec.ts`
- Modify: `src/App.tsx`
- Modify: `index.html`
- Modify: `context.md`

**Interfaces:**
- Consumes: `RouteErrorBoundary` from `src/components/common/ErrorBoundary.tsx`; current top-level `Suspense` boundary in `src/App.tsx`.
- Produces: `AppLoadingFallback(): ReactElement`, used as the top-level `Suspense` fallback. It exposes a `role="status"` immediately and a `Reintentar` button after 10 seconds of unresolved loading.

- [x] **Step 1: Write the unit and browser regressions first**

Create `src/components/common/AppLoadingFallback.test.tsx` with these assertions:

```tsx
import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { AppLoadingFallback } from './AppLoadingFallback';

afterEach(() => vi.useRealTimers());

it('shows an accessible loading message immediately', () => {
  render(<AppLoadingFallback />);
  expect(screen.getByRole('status')).toHaveTextContent('Cargando Iglesia Jerusalén');
  expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
});

it('offers a manual retry after ten seconds', () => {
  vi.useFakeTimers();
  render(<AppLoadingFallback />);
  act(() => vi.advanceTimersByTime(10_000));
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
});
```

Create `e2e/site-startup-resilience.spec.ts` with three Playwright tests:

1. `shows-static-boot-message-when-entry-is-blocked`: abort `**/src/main.tsx`; assert the static status contains `Cargando Iglesia Jerusalén`.
2. `shows-loading-state-while-global-module-is-delayed`: delay `**/src/components/common/GlobalContextMenu.tsx*` by 800 ms; assert the React status is visible before release and home content appears after the module resolves.
3. `shows-app-recovery-when-global-module-rejects`: abort `**/src/components/common/GlobalContextMenu.tsx*`; assert `Error al cargar esta sección` and `Reintentar` are visible.

- [x] **Step 2: Run the focused test and verify the expected failure**

Run: `npm run test -- --run src/components/common/AppLoadingFallback.test.tsx`
Expected: FAIL because `AppLoadingFallback` does not exist.

Run: `npx playwright test e2e/site-startup-resilience.spec.ts --project=chromium`
Expected: the blocked-entry and delayed-module cases fail because the current root has no static or React loading fallback; the rejected-module case fails because the root router has no configured error element.

- [x] **Step 3: Implement the accessible loading component**

Implement `AppLoadingFallback(): ReactElement` with a short Spanish status message, no required animation, and a `Reintentar` button that calls `window.location.reload()` after 10 seconds.

- [x] **Step 4: Run the focused unit tests**

Run: `npm run test -- --run src/components/common/AppLoadingFallback.test.tsx`
Expected: PASS, 2 tests.

- [x] **Step 5: Connect the loading and boot fallbacks**

Replace `fallback={null}` on the top-level route `Suspense` in `src/App.tsx` with `AppLoadingFallback`, and set the root router `errorElement` to the existing `RouteErrorBoundary`. Add a minimal static `role="status"` message and an `href="/"` retry link inside `#root` in `index.html`; React replaces this markup on successful startup, while a failed entry request leaves it visible.

- [x] **Step 6: Record the loading-state rule in `context.md`**

Add a concise project UI rule that top-level loading and failure states remain visible and recoverable on mobile.

- [x] **Step 7: Run the startup browser tests**

Run: `npx playwright test e2e/site-startup-resilience.spec.ts --project=chromium`
Expected: PASS, 3 tests.

---

### Task 2: Isolate 3D welcome failures from the public site

**Files:**
- Create: `e2e/church-welcome-resilience.spec.ts`
- Create: `src/components/common/ErrorBoundary.test.tsx`
- Modify: `src/components/common/ErrorBoundary.tsx`
- Modify: `src/features/home/components/ChurchWelcome3D.tsx`
- Modify: `docs/PROJECT_KNOWLEDGE.md`

**Interfaces:**
- Consumes: existing `ChurchStage3D` lazy component, `onUnavailable` callback, and `/images/church-welcome-fallback.webp`.
- Produces: `GlobalErrorBoundary` accepts optional `onError(error: Error, errorInfo: ErrorInfo): void`; the 3D lazy module uses it to enter the existing `unavailable` flow. Its `Suspense` fallback shows the existing image while the code is pending.

- [x] **Step 1: Add Playwright regressions for 3D failures and mobile**

First create `src/components/common/ErrorBoundary.test.tsx` with this regression:

```tsx
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { GlobalErrorBoundary } from './ErrorBoundary';

it('renders the fallback and reports a child render error', () => {
  const onError = vi.fn();
  render(<GlobalErrorBoundary onError={onError} fallback={<p>Escena alternativa</p>}><BrokenChild /></GlobalErrorBoundary>);
  expect(screen.getByText('Escena alternativa')).toBeInTheDocument();
  expect(onError).toHaveBeenCalledTimes(1);
});
```

`BrokenChild` throws `new Error('stage failed')` during render.

In `e2e/church-welcome-resilience.spec.ts`, add tests that mark the welcome as previously seen before navigation and use the existing `Ver bienvenida 3D` control to exercise the stage:

1. `shows-image-during-delayed-stage-import`: delay `**/src/features/home/components/ChurchStage3D.tsx*` by 800 ms; assert the image appears before the stage module resolves.
2. `contains-rejected-stage-import`: abort `**/src/features/home/components/ChurchStage3D.tsx*`; assert the image appears, home content stays visible, and `Entrar` returns to the home page.
3. `falls-back-when-model-request-fails`: abort `**/models/iglesia-jerusalen-intro.glb`; assert the image fallback and continuation behavior.
4. `falls-back-when-webgl-is-unavailable`: override only WebGL canvas contexts before navigation; assert the image fallback and visible home content.
5. `keeps-mobile-home-independent-of-webgl`: at 320 px and 390 px, assert public home content, no horizontal overflow, and no 3D canvas. Repeat one case with `reducedMotion: 'reduce'`.

- [x] **Step 2: Run the focused browser tests and verify they fail**

Run: `npm run test -- --run src/components/common/ErrorBoundary.test.tsx`
Expected: FAIL because `GlobalErrorBoundary` has no `onError` callback yet.

Run: `npx playwright test e2e/church-welcome-resilience.spec.ts --project=chromium`
Expected: FAIL in the delayed-stage case because `Suspense` currently renders `null`, and in the rejected-stage case because the 3D import currently escalates to the app-level boundary. Existing GLB/WebGL fallback cases should pass and the mobile assertions should preserve current behavior.

- [x] **Step 3: Add the optional callback to the shared error boundary**

Extend `GlobalErrorBoundary` with optional `onError(error, errorInfo)` and invoke it from `componentDidCatch` after recording the error.

- [x] **Step 4: Run the error-boundary unit test**

Run: `npm run test -- --run src/components/common/ErrorBoundary.test.tsx`
Expected: PASS, 1 test.

- [x] **Step 5: Contain the 3D module and show its image while loading**

Wrap the lazy stage and its `Suspense` in `GlobalErrorBoundary`, pass the existing church image as the error fallback, and use `onError={markUnavailable}` so controls that require 3D are hidden after a module failure. Replace the 3D `Suspense` `fallback={null}` with the same image so a slow chunk never leaves the welcome scene visually empty. Keep the existing GLB/WebGL `onUnavailable` path and mobile behavior.

- [x] **Step 6: Run the focused browser tests**

Run: `npx playwright test e2e/church-welcome-resilience.spec.ts --project=chromium`
Expected: PASS, 5 browser tests and the focused ErrorBoundary unit test.

- [x] **Step 7: Record the verified project behavior**

Add a dated entry to `docs/PROJECT_KNOWLEDGE.md` stating that top-level startup now has visible recovery, 3D failures degrade to the existing image, and list the local mobile/WebGL checks. Do not state that production has been fixed or verified.

- [x] **Step 8: Run final verification**

Run: `npm run test -- --run`
Expected: the full Vitest suite passes; report any pre-existing failure by name if the baseline is already red.

Run: `npm run build`
Expected: TypeScript and Vite/PWA build exit successfully.

Run: `git diff --check`
Expected: no whitespace errors.

---

### Task 3: Production chunk recovery and accessible delayed state

**Files:**
- Create: `e2e/production-preload-resilience.spec.ts`
- Create: `playwright.production.config.ts`
- Create: `src/utils/lazyWithRetry.test.ts`
- Modify: `src/main.tsx`
- Modify: `src/components/common/AppLoadingFallback.tsx`
- Modify: `src/components/common/AppLoadingFallback.test.tsx`
- Modify: `src/utils/lazyWithRetry.ts`
- Modify: `playwright.config.ts`
- Modify: `vite.config.ts` (exclude nested local worktrees from Vitest discovery)
- Modify: `context.md`
- Modify: `docs/PROJECT_KNOWLEDGE.md`

- [x] **Step 1: Write regressions first**

Assert the fallback is not permanently `aria-busy` and updates its `role="status"` message after ten seconds. Add a dedicated preview Playwright config that blocks service workers, then test aborting the production Home route chunk and 3D stage chunk while checking the local recovery and document navigation count.

- [x] **Step 2: Run against the existing build and confirm failure**

Run `npm run test -- --run src/components/common/AppLoadingFallback.test.tsx` and `npx playwright test -c playwright.production.config.ts`. Both fail against the pre-fix fallback and unconditional Vite reload behavior.

- [x] **Step 3: Remove the unconditional reload and improve the delayed status**

Remove the unconditional `vite:preloadError` reload listener so Vite import errors reach the local 3D boundary. Keep only one persisted asset refresh for lazy route chunks; on a second failure, show the existing error boundary. Remove the indefinite busy state and update its live status message when recovery becomes available.

- [x] **Step 4: Rebuild and verify production chunk failures**

Run `npm run build`, then `npx playwright test -c playwright.production.config.ts`. The failed route chunk may produce at most one controlled asset refresh before its recovery screen, even when the next failure is separated by 120 seconds; the failed 3D chunk must preserve the page with its image fallback and no navigation. The default Playwright configuration excludes production-only tests.

- [x] **Step 5: Run final checks and update project knowledge**

Run the full Vitest suite, startup and 3D Playwright suite in Chromium, the production preview suite, `npm run build`, and `git diff --check`. The older figures in this draft (73 files/292 tests, 6,066 modules, 214 precache entries) describe an earlier checkout and are superseded by Release Verification below. At drafting, deployment and Supabase publication had not yet been authorized; the user later authorized both on 2026-12-12.

## Release Verification — 2026-12-12

- The user explicitly authorized publication with “publica todo”.
- GitHub PR [#29](https://github.com/iecejerusalen-eng/iglesia-jerusalen/pull/29) was squash-merged. Production commit: `297972bc36da37f9407e866f9776a05cba8d71a3`; `origin/main` was verified at this SHA.
- Vercel preview and production deployments both reached `READY`; the production Vercel check passed. The protected preview was fetched through the authenticated Vercel connector, which confirmed HTTP 200, the boot fallback, and the compiled recovery bundle.
- `https://www.iecejerusalen.com/` now returns HTTP 200 with the new boot fallback and JS bundle. The production bundle returns HTTP 200 and contains the loading and retry states.
- A real browser loaded production at 390 px and 320 px: the home content appeared, body width matched viewport width, no 3D canvas was created, and the console reported zero errors.
- Local checks: Vitest 94 files / 367 tests passed; focused resilience browser tests 8/8 passed; production-preview browser tests 2/2 passed; build and full lint passed (one pre-existing React Compiler warning in `AdvancedTable.tsx`). The broader E2E suite had 30 passing and 5 existing failures in anniversary schedule text and community-stat animation selectors, outside this change.
- `changelog_versiones` 1.14.67 is published in Supabase with four associated `changelog_cambios` rows.
- Security review: compatible lockfile patches removed high and critical audit findings; four moderate findings remain in the Workbox dependency chain. The automatic fix would require lowering the PWA plugin major version, so that downgrade was not included.