import { expect, test } from './fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/schedules*', route => route.fulfill({
    contentType: 'application/json',
    body: JSON.stringify([{ id: 'e2e-schedule', day: 'Domingo', title: 'Reunión de prueba', time_range: '10:00', description: 'Datos aislados de prueba', order_index: 1 }]),
  }));
});

test('mobile visit cards remain inside their container', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const section = page.getByRole('region', { name: 'Información para visitar la iglesia' });
  await expect(section).toBeVisible();
  const box = await section.boundingBox();
  for (const link of await section.getByRole('link').all()) {
    const child = await link.boundingBox();
    expect(child).not.toBeNull();
    expect(child!.x).toBeGreaterThanOrEqual(box!.x - 1);
    expect(child!.x + child!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
  }
  const welcome = page.getByRole('button', { name: 'Ver la iglesia en 3D' });
  await expect(welcome).toBeVisible();
  await welcome.click();
  await expect(page.getByRole('dialog', { name: 'Bienvenida a Iglesia Jerusalén' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(welcome).toBeFocused();
  await expect(page.getByRole('button', { name: 'Volver a ver la bienvenida 3D' })).toHaveCount(0);
});

test('the animated ribbon pauses on focus and resumes on blur', async ({ page }) => {
  await page.goto('/');
  const region = page.getByRole('region', { name: /Fe que inspira/i });
  const track = region.locator('.home-marquee-track');
  await region.focus();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  await page.mouse.move(0, 0);
  await region.blur();
  await expect(track).toHaveCSS('animation-play-state', 'running');
});

test('custom pointer follows the mouse and preserves native editing cursors', async ({ page }) => {
  await page.goto('/');
  const tip = page.locator('.home-pointer-tip');
  await expect(async () => {
    await page.mouse.move(100, 200);
    await expect(tip).toHaveAttribute('data-visible', 'true', { timeout: 500 });
  }).toPass();
  await expect(page.locator('html')).toHaveClass(/home-custom-cursor/);
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).cursor)).toBe('none');
  await expect(tip).toHaveAttribute('aria-hidden', 'true');

  await page.evaluate(() => {
    const area = document.createElement('div');
    area.style.cssText = 'position:fixed;top:80px;left:80px;z-index:99999;background:white';
    area.innerHTML = '<button type="button">Cursor button</button><input aria-label="Cursor input"><textarea aria-label="Cursor textarea"></textarea><div contenteditable="true" aria-label="Cursor editable">Texto editable</div>';
    document.body.appendChild(area);
  });
  await page.getByRole('button', { name: 'Cursor button' }).hover();
  await expect(tip).toHaveAttribute('data-interactive', 'true');
  const halo = page.locator('.home-pointer-halo');
  await expect(halo).toHaveAttribute('data-interactive', 'true');
  await page.mouse.down();
  await expect(tip).toHaveAttribute('data-pressed', 'true');
  await expect(halo).toHaveAttribute('data-pressed', 'true');
  await page.mouse.up();
  await expect(halo).toHaveAttribute('data-pressed', 'false');
  await page.keyboard.press('Tab');
  await expect(tip).toHaveAttribute('data-visible', 'false');
  await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
  for (const label of ['Cursor input', 'Cursor textarea', 'Cursor editable']) {
    const editable = page.getByLabel(label);
    await editable.hover();
    await expect(tip).toHaveAttribute('data-visible', 'false');
    await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
    await expect(editable).not.toHaveCSS('cursor', 'none');
  }
  await page.mouse.move(50, 300);
  await expect(tip).toHaveAttribute('data-visible', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(tip).toHaveAttribute('data-visible', 'false');
  await expect(halo).toBeHidden();
  await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(async () => {
    await page.mouse.move(60, 300);
    await expect(tip).toHaveAttribute('data-visible', 'true', { timeout: 500 });
  }).toPass();
  await page.evaluate(() => document.dispatchEvent(new PointerEvent('pointerleave')));
  await expect(tip).toHaveAttribute('data-visible', 'false');
  await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
});

test('reduced motion keeps the native pointer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.mouse.move(100, 200);
  await expect(page.locator('.home-pointer-tip')).toHaveAttribute('data-visible', 'false');
  await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
  await expect(page.locator('body')).not.toHaveCSS('cursor', 'none');
});

test.describe('touch devices', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('do not activate the custom mouse pointer', async ({ page }) => {
    await page.goto('/');
    await page.touchscreen.tap(100, 200);
    await expect(page.locator('.home-pointer-tip')).toHaveAttribute('data-visible', 'false');
    await expect(page.locator('html')).not.toHaveClass(/home-custom-cursor/);
  });
});

test('system theme follows browser preference and changes without a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => localStorage.removeItem('jerusalen-theme'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveClass(/light/);
  await expect(page.locator('html')).not.toHaveClass(/dark/);
});
