import { test, expect } from '@playwright/test';

test('el lector permite seleccionar con teclado y no cambia la traducción al fallar', async ({ page }) => {
  await page.route('https://bolls.life/get-chapter/**', async route => {
    if (route.request().url().includes('/NVI/')) return route.fulfill({ status: 404, body: 'No disponible' });
    return route.fulfill({ json: [{ pk: 1, verse: 1, text: 'Texto de prueba del capítulo.' }] });
  });
  let fallbackRequests = 0;
  await page.route('https://bible-api.com/**', async route => { fallbackRequests++; await route.abort(); });
  await page.goto('/recursos/biblia');
  const verse = page.getByRole('button', { name: 'Seleccionar versículo 1' });
  await expect(verse).toBeVisible();
  await verse.focus();
  await page.keyboard.press('Enter');
  await expect(verse).toHaveAttribute('aria-pressed', 'true');
  await page.getByLabel('Versión de la Biblia').selectOption('nvi');
  await expect(page.getByText('No se pudo cargar esta versión.', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reintentar', exact: true })).toBeVisible();
  expect(fallbackRequests).toBe(0);
});
