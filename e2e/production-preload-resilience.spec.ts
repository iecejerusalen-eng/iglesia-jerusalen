import { expect, test } from '@playwright/test';

const welcomeStorageKey = 'jerusalen_welcome_3d_seen_v1';

test.describe('resiliencia de chunks en el build de producción', () => {
  test('keeps-a-recoverable-route-when-home-chunk-fails', async ({ page }) => {
    await page.addInitScript(() => {
      const navigationCountKey = '__test_navigation_count__';
      const navigationCount = Number(window.sessionStorage.getItem(navigationCountKey) ?? '0');
      window.sessionStorage.setItem(navigationCountKey, String(navigationCount + 1));

      const originalDateNow = Date.now.bind(Date);
      const elapsedSinceFirstNavigation = navigationCount * 120_000;
      Date.now = () => originalDateNow() + elapsedSinceFirstNavigation;
    });

    let mainDocumentRequests = 0;
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.resourceType() === 'document') mainDocumentRequests += 1;
    });
    await page.route('**/assets/Home-*.js', (route) => route.abort());

    await page.goto('/');

    await expect(page.getByRole('heading', { name: /Error al cargar esta sección|Algo salió mal/ })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole('button', { name: /Reintentar|Recargar página/ })).toBeVisible();
    await page.waitForTimeout(300);
    expect(mainDocumentRequests).toBeLessThanOrEqual(2);
  });

  test('keeps-the-3d-image-fallback-when-production-stage-chunk-fails', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript((storageKey) => {
      window.localStorage.setItem(storageKey, '1');
    }, welcomeStorageKey);

    let mainDocumentRequests = 0;
    let stageChunkRequested = false;
    page.on('request', (request) => {
      if (request.isNavigationRequest() && request.resourceType() === 'document') mainDocumentRequests += 1;
    });
    await page.route('**/assets/ChurchStage3D-*.js', async (route) => {
      stageChunkRequested = true;
      await route.abort();
    });

    await page.goto('/');
    await expect(page.locator('#home_hero')).toBeVisible();
    const replayButton = page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' });
    await replayButton.focus();
    await replayButton.press('Enter');
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toBeVisible();
    await expect.poll(() => stageChunkRequested).toBeTruthy();
    await expect(page.getByRole('img', { name: 'Fachada de Iglesia Jerusalén', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Acercar modelo' })).toHaveCount(0);
    await expect(page.locator('#home_hero')).toBeVisible();
    expect(mainDocumentRequests).toBe(1);
  });
});
