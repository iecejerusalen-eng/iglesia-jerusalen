import { expect, test, type Page } from '@playwright/test';

const welcomeStorageKey = 'jerusalen_welcome_3d_seen_v1';
const stageModulePath = '/src/features/home/components/ChurchStage3D.tsx';
const fallbackImage = 'Fachada de Iglesia Jerusalén';

async function openHome(page: Page, disableWebGL = false) {
  await page.addInitScript(({ storageKey, disableWebGL: blockWebGL }) => {
    window.localStorage.setItem(storageKey, '1');
    if (!blockWebGL) return;

    const originalGetContext = HTMLCanvasElement.prototype.getContext as unknown as (
      this: HTMLCanvasElement,
      contextId: string,
      ...args: unknown[]
    ) => RenderingContext | null;

    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      ...args: unknown[]
    ) {
      if (contextId === 'webgl' || contextId === 'webgl2' || contextId === 'experimental-webgl') {
        return null;
      }
      return originalGetContext.apply(this, [contextId, ...args]);
    } as unknown as typeof HTMLCanvasElement.prototype.getContext;
  }, { storageKey: welcomeStorageKey, disableWebGL });

  await page.goto('/');
  await expect(page.locator('#home_hero')).toBeVisible();
}

async function openWelcome(page: Page) {
  const replayButton = page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' });
  await replayButton.focus();
  await replayButton.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toBeVisible();
}

test.describe('resiliencia de la bienvenida 3D', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  test('shows-image-during-delayed-stage-import', async ({ page }) => {
    let releaseImport: (() => void) | undefined;
    const importGate = new Promise<void>((resolve) => { releaseImport = resolve; });
    await page.route(`**${stageModulePath}*`, async (route) => {
      await importGate;
      await route.continue();
    });

    await openHome(page);
    const stageResponse = page.waitForResponse((response) => response.url().includes(stageModulePath));
    await openWelcome(page);
    await expect(page.getByRole('img', { name: fallbackImage, exact: true })).toBeVisible();

    releaseImport?.();
    expect((await stageResponse).ok()).toBeTruthy();
    await expect(page.locator('#home_hero')).toBeVisible();
  });

  test('contains-rejected-stage-import', async ({ page }) => {
    await page.route(`**${stageModulePath}*`, (route) => route.abort());
    await openHome(page);
    await openWelcome(page);

    await expect(page.getByRole('img', { name: fallbackImage, exact: true })).toBeVisible();
    await expect(page.locator('#home_hero')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' })).toBeVisible();
  });

  test('keeps-the-light-model-when-detail-is-offline', async ({ page }) => {
    let failed = false;
    await page.route('**/models/jerusalen-b5-near.glb', async route => {
      await route.abort();
      failed = true;
    });
    await openHome(page);
    await openWelcome(page);
    await expect.poll(() => failed).toBeTruthy();
    const canvas = page.locator('.church-welcome__canvas');
    await expect(canvas).toHaveAttribute('data-church-lod', 'far');
    await page.getByLabel('Acercar modelo').click();
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute('data-church-lod', 'far');
  });

  test('falls-back-when-model-request-fails', async ({ page }) => {
    let modelRequestAborted = false;
    await page.route('**/models/jerusalen-b5-*.glb', async (route) => {
      modelRequestAborted = true;
      await route.abort();
    });
    await openHome(page);
    await openWelcome(page);

    await expect.poll(() => modelRequestAborted).toBeTruthy();
    await expect(page.getByRole('img', { name: fallbackImage, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
    await expect(page.locator('#home_hero')).toBeVisible();
  });

  test('falls-back-when-webgl-is-unavailable', async ({ page }) => {
    await openHome(page, true);
    await openWelcome(page);

    await expect(page.getByRole('img', { name: fallbackImage, exact: true })).toBeVisible();
    await expect(page.locator('#home_hero')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
  });

  test('keeps-keyboard-focus-in-fallback-dialog-and-restores-it', async ({ page }) => {
    await openHome(page, true);
    await openWelcome(page);
    const dialog = page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' });
    const enter = dialog.getByRole('button', { name: 'Entrar' });
    await expect(dialog.locator('canvas')).toHaveCount(0);
    await expect(dialog.getByRole('button', { name: 'Acercar modelo' })).toHaveCount(0);
    await enter.focus();
    await page.keyboard.press('Tab');
    await expect(enter).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(enter).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' })).toBeFocused();
  });

  test('includes-interactive-canvas-in-modal-keyboard-cycle', async ({ page }) => {
    await openHome(page);
    await openWelcome(page);
    const dialog = page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' });
    const canvas = dialog.locator('canvas');
    // The real stage replaces the import fallback; software WebGL may be unavailable on a host.
    await expect.poll(async () => await canvas.count() > 0 || await dialog.getByRole('button', { name: 'Acercar modelo' }).count() === 0).toBeTruthy();
    test.skip(await canvas.count() === 0, 'WebGL unavailable; fallback keyboard cycle is tested separately.');
    await canvas.focus();
    await expect(canvas).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'Acercar modelo' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(canvas).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(dialog.getByRole('button', { name: 'Entrar' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(canvas).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('keeps-mobile-home-independent-of-webgl', async ({ page }) => {
    for (const { width, reducedMotion } of [
      { width: 320, reducedMotion: false },
      { width: 390, reducedMotion: false },
      { width: 390, reducedMotion: true },
    ]) {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
      await openHome(page);
      await expect(page.locator('.church-welcome__stage canvas')).toHaveCount(0);
      const { innerWidth, scrollWidth } = await page.evaluate(() => ({
        innerWidth: window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    }
  });
});
test('visita 360 conserva la bienvenida al salir y carga las salas a demanda', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const requests: string[] = [];
  page.on('request', request => {
    if (request.url().includes('/models/tour/')) requests.push(request.url());
  });
  await openHome(page);
  await openWelcome(page);
  const welcome = page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' });
  const trigger = welcome.getByRole('button', { name: 'Recorrido 360°' });
  expect(requests).toHaveLength(0);
  await trigger.click();
  const tour = page.getByRole('dialog', { name: 'Visita virtual' });
  await expect(tour).toBeVisible();
  await expect(tour.getByRole('status')).toHaveCount(0);
  expect(requests.map(url => url.split('/').pop())).toEqual(['nave-4096.webp']);
  await tour.getByRole('button', { name: 'Balcón' }).click();
  await expect(tour.getByRole('heading', { name: 'Balcón' })).toBeVisible();
  await expect(tour.getByRole('status')).toHaveCount(0);
  expect(requests.at(-1)).toContain('balcon-4096.webp');
  await page.keyboard.press('Escape');
  await expect(tour).toHaveCount(0);
  await expect(welcome).toBeVisible();
  await expect(trigger).toBeFocused();
});

test('la vista sin WebGL oculta el espacio anterior y permite reintentar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('**/models/tour/altar-*.webp', route => route.abort());
  await openHome(page, true);
  await openWelcome(page);
  await page.getByRole('button', { name: 'Recorrido 360°' }).click();
  const tour = page.getByRole('dialog', { name: 'Visita virtual' });
  await expect(tour.getByRole('img', { name: 'Nave' })).toBeVisible();
  await tour.getByRole('button', { name: 'Altar' }).click();
  const retry = tour.getByRole('button', { name: /Reintentar/ });
  await expect(retry).toBeVisible();
  await expect(tour.locator('img')).toHaveCount(0);
  await page.unroute('**/models/tour/altar-*.webp');
  await retry.click();
  await expect(tour.getByRole('img', { name: 'Altar' })).toBeVisible();
});
