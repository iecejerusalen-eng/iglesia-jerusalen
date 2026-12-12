import { expect, test } from '@playwright/test';

test.describe('resiliencia al iniciar el sitio', () => {
  test('shows-static-boot-message-when-entry-is-blocked', async ({ page }) => {
    await page.route('**/src/main.tsx', (route) => route.abort());

    await page.goto('/');

    await expect(page.locator('#root').getByRole('status')).toContainText('Cargando Iglesia Jerusalén');
    await expect(page.getByRole('link', { name: 'Recargar página' })).toHaveAttribute('href', '/');
  });

  test('shows-loading-state-while-global-module-is-delayed', async ({ page }) => {
    await page.route('**/src/components/common/GlobalContextMenu.tsx*', async (route) => {
      await page.waitForTimeout(800);
      await route.continue();
    });

    const navigation = page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByTestId('app-loading-fallback')).toBeVisible();
    await navigation;
    await expect(page.locator('#home_hero')).toBeVisible();
  });

  test('shows-app-recovery-when-global-module-rejects', async ({ page }) => {
    await page.route('**/src/components/common/GlobalContextMenu.tsx*', (route) => route.abort());

    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Error al cargar esta sección' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible();
  });
});
