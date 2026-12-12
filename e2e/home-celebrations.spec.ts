import { test, expect } from './fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/__home-celebrations-qa*', route => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module">import RefreshRuntime from '/@react-refresh';RefreshRuntime.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;window.__vite_plugin_react_preamble_installed__=true;</script><script type="module" src="/e2e/fixtures/home-celebrations-harness.tsx"></script></body></html>` }));
});

for (const width of [320, 390, 768, 1024, 1440]) for (const dark of [false, true]) {
  test(`versículo y cumpleaños ${width}px ${dark ? 'oscuro' : 'claro'}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`/__home-celebrations-qa?long${dark ? '&dark' : ''}`);
    await expect(page.getByRole('heading', { name: 'Cumpleaños de la semana' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Preparar saludo/i })).toHaveCount(3);
    await page.getByRole('button', { name: /Preparar saludo/i }).first().click();
    const greeting = page.getByRole('textbox').first();
    await expect(greeting).toBeVisible();
    await greeting.fill('¡Feliz cumpleaños! Un abrazo de tu familia Jerusalén.');
    await expect(greeting).toHaveValue('¡Feliz cumpleaños! Un abrazo de tu familia Jerusalén.');
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    const quote = page.locator('blockquote').first();
    await expect(quote).toBeVisible();
    expect(await quote.evaluate(el => getComputedStyle(el).fontStyle)).toBe('normal');
    await page.screenshot({ path: info.outputPath(`celebraciones-${width}-${dark ? 'oscuro' : 'claro'}.png`), fullPage: true });
    expect(errors).toEqual([]);
  });
}

test('sin movimiento, una persona y estados reales de carga/error/vacío', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/__home-celebrations-qa?single');
  await expect(page.getByRole('button', { name: /Preparar saludo/i })).toHaveCount(1);
  await page.getByRole('button', { name: /Preparar saludo/i }).click();
  await expect(page.getByRole('textbox')).toBeVisible();
  await page.goto('/__home-celebrations-qa?empty');
  await expect(page.getByRole('button', { name: /Preparar saludo/i })).toHaveCount(0);
  await page.goto('/__home-celebrations-qa?error');
  await expect(page.getByRole('button', { name: /Preparar saludo/i })).toHaveCount(0);
  await page.goto('/__home-celebrations-qa?loading');
  await expect(page.getByRole('button', { name: /Preparar saludo/i })).toHaveCount(0);
});
