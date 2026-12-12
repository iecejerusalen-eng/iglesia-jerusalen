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
    await expect(page.getByRole('img', { name: fallbackImage })).toBeVisible();

    releaseImport?.();
    expect((await stageResponse).ok()).toBeTruthy();
    await expect(page.locator('#home_hero')).toBeVisible();
  });

  test('contains-rejected-stage-import', async ({ page }) => {
    await page.route(`**${stageModulePath}*`, (route) => route.abort());
    await openHome(page);
    await openWelcome(page);

    await expect(page.getByRole('img', { name: fallbackImage })).toBeVisible();
    await expect(page.locator('#home_hero')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' })).toBeVisible();
  });

  test('falls-back-when-model-request-fails', async ({ page }) => {
    let modelRequestAborted = false;
    await page.route('**/models/iglesia-jerusalen-intro.glb', async (route) => {
      modelRequestAborted = true;
      await route.abort();
    });
    await openHome(page);
    await openWelcome(page);

    await expect.poll(() => modelRequestAborted).toBeTruthy();
    await expect(page.getByRole('img', { name: fallbackImage })).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
    await expect(page.locator('#home_hero')).toBeVisible();
  });

  test('falls-back-when-webgl-is-unavailable', async ({ page }) => {
    await openHome(page, true);
    await openWelcome(page);

    await expect(page.getByRole('img', { name: fallbackImage })).toBeVisible();
    await expect(page.locator('#home_hero')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toHaveCount(0);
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